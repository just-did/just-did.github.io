/* Common fixed native-page demonstration for all theme design copies. */
(() => {
  'use strict';
  const themes = Object.freeze({"paper":"纸页风格","list":"极简清单风格","chat":"对话风格","week":"周视图风格","scifi":"星轨科幻风格","iphone":"iOS 风格","tech":"科技风格","cyberpunk":"赛博朋克风格","green-chat":"绿聊风格","line":"线条风格"});
  window.renderPrototypeThemes = function(container,api) {
    const page=document.createElement('div');
    page.className='settings-page';
    page.innerHTML='<div class="settings-scroll"><header><button type="button" id="demo-themes-back" aria-label="返回"><svg viewBox="0 0 24 24"><path d="M19 12H5m7-7-7 7 7 7"/></svg></button><h1>主题管理</h1></header><section><div class="jd-demo-install"><span><strong>导入安装</strong><small>在安卓应用中选择 .jdtheme 文件</small></span><button type="button" id="demo-themes-install">了解安装</button></div></section><section class="jd-demo-installed"><h2>已安装主题（示意）</h2><div class="jd-demo-item"><span><strong>优化版 V1</strong><small>内置主题</small></span></div><div class="jd-demo-item"><span><strong class="jd-demo-current"></strong><small>当前预览</small></span></div></section><p class="jd-demo-theme-note">仅展示主题管理的样式。预览不请求文件权限，不安装主题，不改变手机真实设置。<br>Demo only; install themes in the Android app.</p></div>';
    container.replaceChildren(page);
    page.querySelector('.jd-demo-current').textContent=themes[document.documentElement.dataset.previewVersion]||'示例主题';
    page.querySelector('#demo-themes-back').onclick=()=>api.go('settings');
    page.querySelector('#demo-themes-install').onclick=()=>api.toast('请在 JustDid 安卓应用安装主题');
  };
})();
