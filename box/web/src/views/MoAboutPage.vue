<template>
  <MoLayout
    header
    border
    solo
  >
    <MoBackHeader>
      <template v-slot:title>蚁阅</template>
    </MoBackHeader>
    <div class="main">
      <div class="markdown-body">
        <h3 class="title">
          让 RSS 更好用
          <br />轻松订阅你喜欢的博客和资讯
        </h3>

        <h4 class="sub-title">用 AI 阅读</h4>
        <p class="center">
          让你的 AI 帮你读订阅，每天精选内容，<br />
          自动翻译外文，还能帮你找源，整理订阅。
        </p>

        <h4 class="sub-title">主要特点</h4>
        <div class="center-wrapper">
          <ul>
            <li>全平台，无广告，无推荐，专注阅读</li>
            <li>支持全文阅读，支持播客和视频内容</li>
            <li>智能查找订阅源，智能裂图修复</li>
            <li>支持夜间模式，全球 RSS 均可订阅</li>
            <li>开源，开箱即用，也支持自己部署</li>
          </ul>
        </div>
        <MoContact />
        <div class="declaration">
          我是蚁阅的长期重度玩家，一直非常喜欢它的轻巧简洁，所有的功能和审美都正好长在了我的诉求点上，但可惜还有一丢丢小细节不甚满意。好在总算能借助AI的魔法上手改造一番了。声明：本项目仅用于爱好者学习练手，如需开箱使用还请直接使用作者的服务
        </div>
        <div class="legal-links">
          <router-link to="/terms">用户协议</router-link>
          <router-link to="/privacy">隐私政策</router-link>
          <router-link to="/complaint">投诉与举报</router-link>
        </div>
      </div>
    </div>
  </MoLayout>
</template>

<script>
import MoLayout from '@/components/MoLayout'
import MoBackHeader from '@/components/MoBackHeader'
import MoContact from '@/components/MoContact'

export default {
  components: { MoLayout, MoBackHeader, MoContact },
}
</script>

<style lang="less" scoped>
@import '~@/styles/common';

.main {
  padding: 16 * @pr;
  padding-bottom: 32 * @pr;
}

.title,
.sub-title {
  text-align: center;
}

.center {
  text-align: center;
}

.center-wrapper {
  display: flex;
  justify-content: center;

  ul {
    display: inline-block;
    margin-bottom: 0;
  }
}

.markdown-body a {
  color: @antTextSemi;
  display: inline-block;
  border-bottom: 1px solid lighten(@antTextSemi, 15%);
  text-decoration: none;
  line-height: 1.15;
  &:hover {
    text-decoration: none;
  }
}

.footer-links {
  display: flex;
  flex-direction: row;
  align-content: center;
  justify-content: center;
  padding-top: 32 * @pr;
  .link {
    margin-left: 16 * @pr;
    margin-right: 16 * @pr;
  }
}

.declaration {
  padding-top: 28 * @pr;
  font-size: 14 * @pr;
  line-height: 1.8;
  color: @antTextSemi;
  text-align: justify;
}

.legal-links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  padding-top: 14 * @pr;

  a {
    margin: 0 9 * @pr;
    font-size: 13 * @pr;
    color: @antTextGrey;
    text-decoration: none;
    border-bottom: 1px solid @antLineGrey;
    line-height: 1.5;
  }
}
</style>