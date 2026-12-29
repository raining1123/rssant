# 蚁阅 ( RSSAnt ) · 自部署定制版

> 这是 [anyant/rssant](https://github.com/anyant/rssant) 的自部署定制分支，基于上游 **v1.11.0**。
> 面向「自己部署、自己维护」的场景：去掉了会员相关入口，补充了全文搜索、异常推送等自用功能，
> 并修掉了表格显示、AVIF 图片、宽屏布局等一系列使用中遇到的问题。

本仓库仅用于爱好者学习练手，不提供官方开箱即用服务，需要自行 Docker 部署。

---

## 本仓库的定制

### 功能增强

| 功能 | 说明 |
|---|---|
| 全文搜索 | 支持标题、摘要、**正文**三处匹配。正文从 PostgreSQL 分卷存储里解码后检索，不限于点开过的文章 |
| 搜索结果高亮 | 结果列表的标题与摘要里，命中的关键词高亮标出 |
| 列表排序切换 | 可在「最新在前」与「最早在前」之间切换，切换后立即生效 |
| 恢复全部未读 | 顶部打勾按钮长按：有未读时全部标已读，已全部读完时再长按恢复全部未读 |
| 订阅源异常推送 | 订阅源抓取异常时，通过 **Gotify** 或 **ntfy** 主动推送通知，同一源有冷却时间避免刷屏 |
| 标题直接编辑 | 订阅源详情页点标题文字即可直接改；回车确定、ESC 取消，进入编辑自动全选 |
| 供稿地址折叠 | 订阅源详情页默认只显示「供稿地址」，其余字段折叠在「展开更多信息」里 |

### 显示与排版修复

| 问题 | 处理 |
|---|---|
| 表格显示错乱 | 修复部分站点（WordPress、少数派等）文章里的数据表格被拆散、串行的问题，保留表格内联样式 |
| AVIF 图片不显示 | 图片代理不再向源站声明 AVIF；源站仍返回 AVIF 时转码为 JPEG 兜底，兼容旧浏览器 |
| 深色模式滚动条看不清 | 深色模式下滚动条改为不透明深灰；浅色模式保持原样 |
| 滚动条太粗 / 到处乱跑 | 自定义细滚动条：静止时隐藏，滚动时才显示灰色细条 |
| 宽屏两侧不贴边 | 取消页面最大宽度限制，左右栏顶住浏览器边框 |
| 左侧栏宽度跳动 | 进入设置等页面时左栏不再忽宽忽窄 |
| 列表行距不一致 | 统一全部左侧栏的列表行距与行高，标题、摘要排版对齐 |
| 选中项出现细线 | 选中态改用浅蓝底色，去掉行间外溢的蓝灰阴影线 |

### 部署与构建

| 项目 | 说明 |
|---|---|
| 单仓库单容器 | 前端源码内置在 `box/web`，无需再单独克隆前端仓库，一条 `docker build` 直接出完整镜像 |
| 阿里云镜像源 | Debian / PyPI 源换为阿里云，解决 `archive.debian.org` 解析失败与 security 源 404 |
| 单容器 compose | 附带 `docker-compose.yml`，默认映射 `31212:80`，数据卷与官方实例完全隔离 |
| PWA 自动更新 | 检测到新版本自动接管刷新，并刷新 Workbox 缓存标识，避免浏览器卡在旧样式 |

### 移除的内容

- 账号页、帮助页的「蚁阅会员」入口
- 关于页的官方外部链接，改为「需要自行 docker 部署」，并补充作者自述与使用声明

### 版本号

主界面左上角「蚁阅」旁显示 `rssant`，左栏底部显示版本号，格式为 `26122901`
（前六位为年月日，后两位为当天迭代序号，当天从 01 开始）。

---

## 与上游的关系

- 基线：上游 [anyant/rssant](https://github.com/anyant/rssant) **v1.11.0**（2026-12-28 发布）
- 上游的「用 AI 阅读」「每日精选」「双语阅读」「账号自助注销」等功能均完整保留
- 上游的会员到期阅读限制仅在官方开启付费功能时生效，自部署实例不受影响
- 定制改动集中在 10 个后端/构建文件与 29 个前端文件，升级上游时可对照合并

---

## 部署文档

蚁阅基于Docker部署，服务器环境要求:

- Linux, 1G 内存
- [Docker](https://developer.aliyun.com/mirror/docker-ce) + [镜像加速器](https://juejin.im/post/5cd2cf01f265da0374189441)

#### 第一步，准备配置文件

配置文件保存为 `~/rssant/rssant.env`，按照注释说明修改。

```bash
# 默认关闭DEBUG，请勿在开发测试之外开启DEBUG
RSSANT_DEBUG=0

# 请随机生成一个字符串
RSSANT_SECRET_KEY=SECRET

# 应用的访问地址
RSSANT_ROOT_URL=http://localhost:6789

# 检查订阅的时间间隔，默认30分钟
RSSANT_CHECK_FEED_MINUTES=30

# 是否开放注册，默认开启。关闭后邮箱注册和 GitHub 首次登录都不会建号，已注册用户不受影响
# 关闭后 GitHub 登录仅对已绑定账号有效，需要时先用账号密码登录并在账号设置里绑定 GitHub
RSSANT_USER_REGISTRATION_ENABLE=true

# 请前往GITHUB设置页面申请，不需要Github登录可留空
# GitHub OAuth callback:
# http://<你的域名>/api/v1/accounts/github/login/callback/
RSSANT_GITHUB_CLIENT_ID=
RSSANT_GITHUB_SECRET=

# SMTP邮件功能，不需要注册功能可留空
RSSANT_ADMIN_EMAIL=
RSSANT_SMTP_ENABLE=false
RSSANT_SMTP_HOST=smtp.qq.com
RSSANT_SMTP_PORT=465
RSSANT_SMTP_USE_SSL=true
RSSANT_SMTP_USERNAME=
RSSANT_SMTP_PASSWORD=

# RSS代理功能，可留空
# 参考项目 cloudflare_worker/rssant 目录下的说明部署代理
RSSANT_RSS_PROXY_ENABLE=false
RSSANT_RSS_PROXY_URL=
RSSANT_RSS_PROXY_TOKEN=

# 为保障网络安全，默认不允许订阅局域网地址，如有需要可设置为true
# RSSANT_ALLOW_PRIVATE_ADDRESS=true

# 以下配置保持不动
RSSANT_PG_DB=rssant
RSSANT_PG_HOST=localhost
RSSANT_PG_USER=rssant
RSSANT_PG_PASSWORD=rssant
```

#### 第二步，启动服务

将以下脚本保存为 `~/rssant/start.sh`，其中端口 `6789` 可改为自定义端口。

```bash
#!/bin/bash

docker volume create rssant-postgres-data || true
docker volume create rssant-postgres-logs || true

docker rm -f rssant || true
docker run -ti --name rssant -d \
    -p 6789:80 \
    --env-file ~/rssant/rssant.env \
    -v rssant-postgres-data:/var/lib/postgresql/11/main \
    -v rssant-postgres-logs:/var/log/postgresql \
    --log-driver json-file --log-opt max-size=50m --log-opt max-file=10 \
    --restart unless-stopped \
    guyskk/rssant:latest

docker logs --tail 1000 -f rssant
```

先执行 `sed -i 's/\r//' ~/rssant/start.sh` 处理脚本换行符，再启动服务 `bash ~/rssant/start.sh`，当看到下面的日志时，服务就启动好了。

```bash
# 初始化数据库的日志
I 2019-12-22 11:01:36 scripts.django_db_init:26   extension hstore created
I 2019-12-22 11:01:36 scripts.django_db_init:33   create admin user
I 2019-12-22 11:01:36 scripts.django_db_init:41   update site info
I 2019-12-22 11:01:36 scripts.django_db_init:53   create github social app
# 程序正常运行中的日志
I 2019-12-22 13:16:08 rssant_harbor.actors.rss:418  delete 0 old feed creations
I 2019-12-22 13:16:08 rssant_harbor.actors.rss:423  retry 0 status=UPDATING feed creations
I 2019-12-22 13:16:08 rssant_harbor.actors.rss:429  retry 0 status=PENDING feed creations
```

执行 `docker exec -ti rssant supervisorctl status`, 以下进程状态说明一切正常：

```
api                              RUNNING   pid 9, uptime 0:10:03
async-api                        RUNNING   pid 10, uptime 0:10:03
harbor                           RUNNING   pid 11, uptime 0:10:03
initdb                           EXITED    Dec 22 01:15 PM
nginx                            RUNNING   pid 15, uptime 0:10:03
postgres                         RUNNING   pid 17, uptime 0:10:03
scheduler                        RUNNING   pid 19, uptime 0:10:03
worker                           RUNNING   pid 21, uptime 0:10:03
```

访问 http://localhost:6789/admin/    用户名: admin 密码: admin  
点击页面右上角 "CHANGE PASSWORD" 修改密码。

**大功告成，返回首页即可开始使用了！**

如需停止服务，执行: `docker rm -f rssant`  
如需备份数据，备份 `rssant-postgres-data` 这个卷即可，其他卷可忽略。  

## 开发环境

#### 系统级依赖

- Linux 或 macOS
- [Docker](https://developer.aliyun.com/mirror/docker-ce) + [镜像加速器](https://juejin.im/post/5cd2cf01f265da0374189441)
- Python环境 https://mise.jdx.dev/lang/python.html
- Python依赖管理 https://github.com/astral-sh/uv
- Node.js环境 https://mise.jdx.dev/lang/node.html

#### 后端

安装依赖

```
git clone git@github.com:anyant/rssant.git
cd rssant
mise install python@3.8
python -m venv .venv
bash ./setup.sh
```

启动数据库

```
bash ./scripts/postgres_start.sh
```

初始化数据库

```
python manage.py migrate
python manage.py runscript django_db_init
```

开多个终端，分别启动以下服务

```
bash ./rundev-api.sh
bash ./rundev-worker.sh
python ./run-scheduler.py
python ./run-asyncapi.py
```

访问 http://127.0.0.1:6788/doc/v1/  账号: admin 密码: admin

访问 http://127.0.0.1:6788/docs/v1/#api-v1-feed-import-create   
点击 Interact，输入任意博客地址，例如: `https://www.ruanyifeng.com/blog/` , 然后提交。  
请求应当正常返回，后台任务控制台会输出查找订阅的日志信息。  

测试

```
pytest
```

打包

```
bash deploy/rssant_server/build.sh
bash deploy/rssant_asyncapi/build.sh
```

#### 前端

```
git clone git@github.com:anyant/rssant-web.git
cd rssant-web
mise install node@16
npm install
npm run serve
```

访问 http://127.0.0.1:6789/ 即可看到前端页面。

打包

```
bash deploy/build.sh
```

#### guyskk/rssant

**打包**

```
bash ./box/build.sh
```

**运行**

```
bash ./box/run.sh
```

**多平台打包**

参考 https://docs.docker.com/build/building/multi-platform/

```
bash ./box/build-all.sh
```
