// pages/album/album.js
const util = require('../../utils/util.js');

Page({
  data: {
    album: []
  },

  onShow: function () {
    // 每次进入页面时都从本地存储加载相册数据
    const albumData = wx.getStorageSync('catAlbum') || [];
    // 格式化时间戳
    albumData.forEach(item => {
      item.formattedTime = util.formatTime(new Date(item.timestamp));
    });
    this.setData({
      album: albumData.reverse() // 让最新的照片显示在最上面
    });
  }
});
