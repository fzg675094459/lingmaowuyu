// utils/catManager.js

// 技能定义
const SKILLS = [
  { level: 3, name: '咕噜咕噜', description: '抚摸时心情增加效果提升！' },
  { level: 5, name: '美食家', description: '喂食时饱食度增加效果提升！' }
];

// 初始状态
function getInitialCatState() {
  return {
    mood: 80,
    satiety: 70,
    level: 1,
    exp: 0,
    expToNextLevel: 100,
    image: '/assets/cat_normal.svg',
    unlockedSkills: []
  };
}

// 交互逻辑
function feed(cat) {
  let satietyBoost = 15;
  if (hasSkill(cat, '美食家')) {
    satietyBoost = 20; // 技能效果
  }
  cat.satiety = Math.min(100, cat.satiety + satietyBoost);
  cat.mood = Math.min(100, cat.mood + 5);
  return cat;
}

function pet(cat) {
  let moodBoost = 10;
  if (hasSkill(cat, '咕噜咕噜')) {
    moodBoost = 15; // 技能效果
  }
  cat.mood = Math.min(100, cat.mood + moodBoost);
  return cat;
}

function play(cat) {
  cat.mood = Math.min(100, cat.mood + 20);
  cat.satiety = Math.max(0, cat.satiety - 10);
  return cat;
}

// 经验和升级逻辑
function addExp(cat, expGained) {
  cat.exp += expGained;
  let leveledUp = false;
  let newSkill = null;

  while (cat.exp >= cat.expToNextLevel) {
    leveledUp = true;
    cat.exp -= cat.expToNextLevel;
    cat.level++;
    cat.expToNextLevel = Math.floor(cat.expToNextLevel * 1.5);
    
    // 检查是否有新技能解锁
    const skillToUnlock = SKILLS.find(skill => skill.level === cat.level);
    if (skillToUnlock && !hasSkill(cat, skillToUnlock.name)) {
      cat.unlockedSkills.push(skillToUnlock);
      newSkill = skillToUnlock;
    }
  }
  return { cat, leveledUp, newSkill };
}

// 状态衰减
function decay(cat) {
  cat.mood = Math.max(0, cat.mood - 1);
  cat.satiety = Math.max(0, cat.satiety - 2);
  return cat;
}

// 辅助函数
function hasSkill(cat, skillName) {
  return cat.unlockedSkills.some(skill => skill.name === skillName);
}

module.exports = {
  getInitialCatState,
  feed,
  pet,
  play,
  addExp,
  decay
};
