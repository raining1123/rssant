<template>
  <MoLayout grey header>
    <MoBackHeader border>
      <template v-slot:title>搜索文章</template>
    </MoBackHeader>
    <div class="search-page">
      <form class="search-bar" @submit.prevent="onSubmit">
        <input
          v-model="keyword"
          class="search-input"
          type="search"
          placeholder="搜索标题、摘要或正文"
          autocomplete="off"
        />
        <mu-button small color="primary" type="submit" :disabled="loading || !keyword.trim()">
          搜索
        </mu-button>
      </form>
      <div class="search-tip" v-if="!searched">输入关键词，全文搜索已订阅文章（含正文）</div>
      <div class="search-tip" v-else-if="loading && storys.length === 0">搜索中…</div>
      <div class="search-tip" v-else-if="searched && !loading && storys.length === 0">
        没有找到与「{{ lastKeyword }}」相关的文章
      </div>
      <div class="search-result-count" v-if="storys.length > 0">
        找到 {{ total }} 篇相关文章
      </div>
      <div class="search-list">
        <div
          v-for="story in storys"
          :key="story.id"
          class="search-item"
          @click="openStory(story)"
        >
          <div class="search-item-title" v-html="highlightHtml(story.title || '无标题', lastKeyword)"></div>
          <div class="search-item-meta">
            <span v-if="story.feed && story.feed.title" class="search-item-feed">{{ story.feed.title }}</span>
            <span class="search-item-date">{{ formatDateFriendly(story.dt_published) }}</span>
          </div>
          <div class="search-item-summary" v-if="story.summary" v-html="highlightHtml(story.summary, lastKeyword)"></div>
        </div>
      </div>
      <div class="search-more" v-if="storys.length > 0 && storys.length < total">
        <mu-button flat small color="primary" :disabled="loading" @click="loadMore">
          {{ loading ? '加载中…' : '加载更多' }}
        </mu-button>
      </div>
    </div>
  </MoLayout>
</template>

<script>
import _ from 'lodash'
import MoLayout from '@/components/MoLayout'
import MoBackHeader from '@/components/MoBackHeader'
import { API } from '@/plugin/api'
import { formatDateFriendly } from '@/plugin/datefmt'

const PAGE_SIZE = 30

export default {
  name: 'MoSearchPage',
  components: { MoLayout, MoBackHeader },
  data() {
    return {
      keyword: this.$route.query.q || '',
      lastKeyword: '',
      searched: false,
      loading: false,
      storys: [],
      total: 0,
      offset: 0,
    }
  },
  mounted() {
    if (!_.isEmpty(this.keyword.trim())) {
      this.doSearch(true)
    }
  },
  methods: {
    formatDateFriendly,
    plainSummary(text) {
      return String(text)
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/\s+/g, ' ')
        .trim()
    },
    escapeHtml(text) {
      return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
    },
    highlightHtml(text, keyword) {
      let plain = this.plainSummary(text)
      let kw = (keyword || '').trim()
      if (!kw) {
        return this.escapeHtml(plain)
      }
      let escapedKw = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      let regex = new RegExp('(' + escapedKw + ')', 'gi')
      let parts = plain.split(regex)
      return parts
        .map((part, index) => (index % 2 === 1
          ? `<mark class="search-highlight">${this.escapeHtml(part)}</mark>`
          : this.escapeHtml(part)))
        .join('')
    },
    onSubmit() {
      this.doSearch(true)
    },
    loadMore() {
      this.doSearch(false)
    },
    async doSearch(reset) {
      let q = (this.keyword || '').trim()
      if (_.isEmpty(q)) {
        return
      }
      if (this.loading) {
        return
      }
      this.loading = true
      let offset = reset ? 0 : this.offset
      try {
        let result = await API.story.search({
          q: q,
          limit: PAGE_SIZE,
          offset: offset,
        })
        let rows = _.get(result, 'storys') || []
        this.storys = reset ? rows : this.storys.concat(rows)
        this.total = _.get(result, 'total') || 0
        this.offset = offset + rows.length
        this.lastKeyword = q
        this.searched = true
        if (reset && this.$route.query.q !== q) {
          this.$router.replace({ path: '/search', query: { q: q } })
        }
      } catch (ex) {
        this.searched = true
        this.storys = reset ? [] : this.storys
        this.total = reset ? 0 : this.total
        this.$toast && this.$toast.error('搜索失败，请稍后重试')
      } finally {
        this.loading = false
      }
    },
    openStory(story) {
      if (!story || !story.feed) {
        return
      }
      this.$router.push({
        path: '/story',
        query: { feed: story.feed.id, offset: story.offset },
      })
    },
  },
}
</script>

<style lang="less" scoped>
@import '~@/styles/common';

.search-page {
  padding: 12 * @pr;
}

.search-bar {
  display: flex;
  align-items: center;
}

.search-input {
  flex: 1;
  height: 36 * @pr;
  padding: 0 10 * @pr;
  border: 1px solid @antLineGrey;
  border-radius: 4 * @pr;
  background: @antBackWhite;
  color: @antTextSemi;
  font-size: 14 * @pr;
  outline: none;
}

.search-tip {
  margin-top: 24 * @pr;
  text-align: center;
  color: @antTextGrey;
  font-size: 14 * @pr;
}

.search-result-count {
  margin: 12 * @pr 0 4 * @pr;
  color: @antTextGrey;
  font-size: 12 * @pr;
}

.search-item {
  padding: 12 * @pr;
  margin-bottom: 8 * @pr;
  border-radius: 4 * @pr;
  background: @antBackWhite;
  cursor: pointer;
}

.search-item-title {
  color: @antTextSemi;
  font-size: 15 * @pr;
  font-weight: bold;
  line-height: 1.4;
}

.search-item-meta {
  display: flex;
  justify-content: space-between;
  margin-top: 6 * @pr;
  color: @antTextLight;
  font-size: 12 * @pr;
}

.search-item-summary {
  margin-top: 6 * @pr;
  color: @antTextGrey;
  font-size: 13 * @pr;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.search-highlight {
  background: #ffe58f;
  color: inherit;
  padding: 0 1px;
  border-radius: 2 * @pr;
}

.search-more {
  margin: 12 * @pr 0;
  text-align: center;
}
</style>
