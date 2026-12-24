"""订阅源异常推送通知（Gotify / ntfy）。

仅使用 Python 标准库，无需额外依赖。配置项见 rssant_config/env.py：
    RSSANT_NOTIFY_GOTIFY_URL / RSSANT_NOTIFY_GOTIFY_TOKEN
    RSSANT_NOTIFY_NTFY_URL / RSSANT_NOTIFY_NTFY_TOPIC / RSSANT_NOTIFY_NTFY_TOKEN
    RSSANT_NOTIFY_COOLDOWN_MINUTES
"""
import json
import logging
import threading
import time
import urllib.request

from rssant_api.models import FeedStatus
from rssant_config import CONFIG

LOG = logging.getLogger(__name__)

_LOCK = threading.Lock()
_ERROR_REPORTED = set()
_LAST_SENT_AT = {}


def _http_post(url, data, headers, timeout=10):
    req = urllib.request.Request(
        url, data=data, headers=headers, method='POST'
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.status


def _send_gotify(title, message, priority):
    url = CONFIG.notify_gotify_url.rstrip('/') + '/message'
    payload = json.dumps(
        {'title': title, 'message': message, 'priority': priority},
        ensure_ascii=False,
    ).encode('utf-8')
    headers = {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Gotify-Key': CONFIG.notify_gotify_token,
    }
    _http_post(url, payload, headers)


def _send_ntfy(title, message, priority):
    url = CONFIG.notify_ntfy_url.rstrip('/')
    if CONFIG.notify_ntfy_topic:
        url = url + '/' + CONFIG.notify_ntfy_topic.strip('/')
    headers = {
        'Content-Type': 'text/plain; charset=utf-8',
        'Title': title,
        'Priority': str(priority),
        'Tags': 'warning,rss',
    }
    if CONFIG.notify_ntfy_token:
        headers['Authorization'] = 'Bearer ' + CONFIG.notify_ntfy_token
    _http_post(url, message.encode('utf-8'), headers)


def _do_notify(title, message, priority):
    sent = False
    if CONFIG.notify_gotify_url and CONFIG.notify_gotify_token:
        try:
            _send_gotify(title, message, priority)
            sent = True
        except Exception as ex:
            LOG.warning('gotify notify failed: %r', ex)
    if CONFIG.notify_ntfy_url and CONFIG.notify_ntfy_topic:
        try:
            _send_ntfy(title, message, priority)
            sent = True
        except Exception as ex:
            LOG.warning('ntfy notify failed: %r', ex)
    LOG.info('feed error notification %s: %s', 'sent' if sent else 'not configured', title)


def notify_feed_status(feed_id, status, warnings=None, response_status=None):
    """订阅源状态变化时调用：异常时推送并冷却去重，恢复正常后重置。"""
    cooldown_seconds = max(1, int(CONFIG.notify_cooldown_minutes)) * 60
    now = time.monotonic()
    with _LOCK:
        if status != FeedStatus.ERROR:
            _ERROR_REPORTED.discard(feed_id)
            _LAST_SENT_AT.pop(feed_id, None)
            return
        last_sent = _LAST_SENT_AT.get(feed_id)
        if feed_id in _ERROR_REPORTED and last_sent is not None:
            if now - last_sent < cooldown_seconds:
                return
        _ERROR_REPORTED.add(feed_id)
        _LAST_SENT_AT[feed_id] = now

    detail = (warnings or '').strip()
    if response_status is not None:
        prefix = 'HTTP {}'.format(response_status)
        detail = prefix + ('；' + detail if detail else '')
    title = '蚁阅订阅源异常 #{}'.format(feed_id)
    message = '订阅源 #{} 抓取失败\n{}'.format(
        feed_id, detail or '请检查订阅地址或稍后自动重试'
    )
    thread = threading.Thread(
        target=_do_notify, args=(title, message, 8), daemon=True
    )
    thread.start()
