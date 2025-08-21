// pages/index/index.js
const catManager = require('../../utils/catManager.js');

Page({
  data: {
    cat: catManager.getInitialCatState(),
    feedback: '它看起来很满足。',
    isInteracting: false,
    decayTimer: null,
    // ... (feedback pools remain the same)
    feedbacks: {
      feed: ['Yummy!', '猫咪吃得很开心！', '是它最喜欢的食物！'],
      pet: ['咕噜咕噜...', '猫咪蹭了蹭你的手。', '好舒服...'],
      play: ['它追着逗猫棒玩疯了！', '好有趣！', '再玩一次！'],
      low_status: ['它看起来又饿又失落...', '猫咪的肚子在叫了...', '它看起来有点孤单。'],
      level_up: ['恭喜！猫咪升到了 {level} 级！', '感觉自己变强了！']
    }
  },

  onLoad: function () {
    // 可以在这里加载云端或本地存储的数据来覆盖初始状态
    this.startDecay();
    this.updateCatImage();
  },

  onUnload: function() {
    if (this.data.decayTimer) {
      clearInterval(this.data.decayTimer);
    }
  },

  // --- 交互事件 ---
  onFeed: function() {
    const newCatState = catManager.feed(this.data.cat);
    this.setData({ 
      cat: newCatState,
      feedback: this.getRandomFeedback('feed')
    });
    this.addExpAndUpdate(10);
    this.triggerInteractionAnimation('feed');
  },

  onPet: function() {
    const newCatState = catManager.pet(this.data.cat);
    this.setData({ 
      cat: newCatState,
      feedback: this.getRandomFeedback('pet')
    });
    this.addExpAndUpdate(5);
    this.triggerInteractionAnimation('pet');
  },

  onPlay: function() {
    const newCatState = catManager.play(this.data.cat);
    this.setData({ 
      cat: newCatState,
      feedback: this.getRandomFeedback('play')
    });
    this.addExpAndUpdate(15);
    this.triggerInteractionAnimation('play');
  },

  goToAlbum: function() {
    wx.navigateTo({
      url: '/pages/album/album',
    });
  },

  // --- 核心逻辑 ---
  addExpAndUpdate: function(expGained) {
    const { cat, leveledUp, newSkill } = catManager.addExp(this.data.cat, expGained);
    
    if (leveledUp) {
      this.setData({
        feedback: this.getRandomFeedback('level_up', { level: cat.level })
      });
      this.takeSnapshot(); // 升级时拍照
      
      if (newSkill) {
        // 弹出技能解锁提示
        wx.showModal({
          title: '解锁新技能！',
          content: `${newSkill.name}: ${newSkill.description}`,
          showCancel: false
        });
      }
    }
    this.setData({ cat });
  },

  startDecay: function() {
    const decayTimer = setInterval(() => {
      const newCatState = catManager.decay(this.data.cat);
      this.setData({ cat: newCatState });

      if (!this.data.isInteracting) {
        if (newCatState.mood < 30 || newCatState.satiety < 30) {
          this.setData({ feedback: this.getRandomFeedback('low_status') });
        }
      }
      this.updateCatImage();
    }, 5000);
    this.setData({ decayTimer });
  },

  // --- 成长相册 ---
  takeSnapshot: function() {
    const snapshot = {
      ...this.data.cat,
      timestamp: Date.now(),
      image: this.data.cat.image // 保存当前状态的图片
    };
    const album = wx.getStorageSync('catAlbum') || [];
    album.push(snapshot);
    wx.setStorageSync('catAlbum', album);

    wx.showToast({
      title: '已记录美好瞬间',
      icon: 'success',
      duration: 1500
    });
  },

  // --- UI & 动画 ---
  updateCatImage: function(interactionType = null) {
    let image = '/assets/cat_normal.svg';
    const { mood, satiety } = this.data.cat;

    if (interactionType) {
      image = '/assets/cat_happy.svg';
    } else if (mood < 30 || satiety < 30) {
      image = '/assets/cat_sad.svg';
    }
    
    this.setData({ 'cat.image': image });

    if (interactionType) {
      setTimeout(() => {
        this.updateCatImage(); 
      }, 500);
    }
  },

  triggerInteractionAnimation: function(type) {
    this.setData({ isInteracting: true });
    this.updateCatImage(type);
    setTimeout(() => {
      this.setData({ isInteracting: false });
    }, 500);
  },

  getRandomFeedback: function(type, context = {}) {
    const pool = this.data.feedbacks[type];
    let text = pool[Math.floor(Math.random() * pool.length)];
    if (context.level) {
      text = text.replace('{level}', context.level);
    }
    return text;
  },
});