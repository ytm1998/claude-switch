import Conf from 'conf';

const config = new Conf({
  projectName: 'claude-switch',
  cwd: process.env.HOME,
  fileExtension: 'json',
  schema: {
    profiles: {
      type: 'object',
      default: {}
    },
    current: {
      type: ['string', 'null'],
      default: null
    },
    version: {
      type: 'string',
      default: '1.1.0'
    }
  }
});

/**
 * 获取所有中转站配置
 */
export function getProfiles() {
  return config.get('profiles', {});
}

/**
 * 获取当前选中的中转站名称
 */
export function getCurrentProfileName() {
  return config.get('current', null);
}

/**
 * 设置当前选中的中转站
 */
export function setCurrentProfileName(name) {
  config.set('current', name);
}

/**
 * 获取当前中转站配置
 */
export function getCurrentProfile() {
  const currentName = getCurrentProfileName();
  if (!currentName) return null;
  return getProfile(currentName);
}

/**
 * 获取指定名称的中转站配置
 */
export function getProfile(name) {
  const profiles = getProfiles();
  return profiles[name] || null;
}

/**
 * 添加新的中转站
 */
export function addProfile(name, profile) {
  const profiles = getProfiles();
  profiles[name] = profile;
  config.set('profiles', profiles);
}

/**
 * 更新中转站配置
 */
export function updateProfile(name, profile) {
  const profiles = getProfiles();
  profiles[name] = profile;
  config.set('profiles', profiles);
}

/**
 * 删除中转站
 */
export function removeProfile(name) {
  const profiles = getProfiles();
  delete profiles[name];
  config.set('profiles', profiles);

  // 如果删除的是当前选中的中转站，清空当前选择
  if (getCurrentProfileName() === name) {
    config.set('current', null);
  }
}

/**
 * 检查中转站是否存在
 */
export function hasProfile(name) {
  const profiles = getProfiles();
  return name in profiles;
}

/**
 * 获取所有中转站名称列表
 */
export function getProfileNames() {
  return Object.keys(getProfiles());
}

/**
 * 获取配置文件路径
 */
export function getConfigPath() {
  return config.path;
}
