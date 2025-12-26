class AudioManager {
  constructor() {
    this.audios = new Map();
    this.isInitialized = false;
    this.isInitializing = false;
    this.initPromise = null;
    
    // 音频配置映射
    this.audioConfig = {
      'scan': { src: '/static/scan.wav', preload: true },
      'error': { src: '/static/error.mp3', preload: true },
      'warning': { src: '/static/warning.mp3', preload: true }
    };
  }

  // 优化初始化方法
  async init() {
    if (this.isInitialized) {
      return Promise.resolve();
    }
    
    if (this.isInitializing) {
      return this.initPromise;
    }

    this.isInitializing = true;
    console.log('开始初始化音频管理器');
    
    this.initPromise = new Promise(async (resolve) => {
      try {
        const preloadPromises = [];
        
        // 只预加载必要的音频
        Object.keys(this.audioConfig).forEach(key => {
          if (this.audioConfig[key].preload) {
            preloadPromises.push(
              this.preloadAudio(key, this.audioConfig[key].src)
                .catch(err => {
                  console.warn(`音频 ${key} 预加载失败:`, err);
                  // 单个失败不影响整体
                })
            );
          }
        });

        await Promise.allSettled(preloadPromises);
        this.isInitialized = true;
        this.isInitializing = false;
        console.log('音频管理器初始化完成');
        resolve();
      } catch (error) {
        console.error('音频管理器初始化异常:', error);
        this.isInitialized = true; // 即使失败也标记为已初始化，避免阻塞
        this.isInitializing = false;
        resolve();
      }
    });

    return this.initPromise;
  }

  // 优化预加载方法
  preloadAudio(key, src) {
    return new Promise((resolve, reject) => {
      const audio = uni.createInnerAudioContext();
      audio.src = src;
      audio.autoplay = false;

      // 缩短超时时间
      const timeoutTimer = setTimeout(() => {
        console.warn(`音频 ${key} 加载超时`);
        audio.destroy();
        resolve(); // 超时也继续
      }, 5000); // 从10秒缩短到5秒

      audio.onCanplay(() => {
        clearTimeout(timeoutTimer);
        this.audios.set(key, audio);
        console.log(`音频 ${key} 预加载完成`);
        resolve(audio);
      });

      audio.onError((err) => {
        clearTimeout(timeoutTimer);
        console.error(`音频 ${key} 加载失败:`, err);
        audio.destroy();
        reject(err);
      });
    });
  }

  // 优化播放方法 - 核心优化
  async play(key) {
    // 如果没有初始化，立即初始化但不等待
    if (!this.isInitialized && !this.isInitializing) {
      this.init().catch(console.error);
    }

    let audio = this.audios.get(key);
    
    // 如果音频已加载，立即播放
    if (audio && this.isAudioValid(audio)) {
      return this.playImmediately(audio, key);
    }

    // 音频不存在或无效，尝试快速重新加载
    console.warn(`音频 ${key} 未就绪，尝试快速加载`);
    return this.quickLoadAndPlay(key);
  }

  // 立即播放（不检查初始化状态）
  playImmediately(audio, key) {
    try {
      audio.stop();
      audio.seek(0);
      audio.play();
      return true;
    } catch (error) {
      console.error(`立即播放音频 ${key} 失败:`, error);
      return false;
    }
  }

  // 快速加载并播放
  async quickLoadAndPlay(key) {
    const config = this.audioConfig[key];
    if (!config) {
      console.error(`未知音频键: ${key}`);
      return false;
    }

    try {
      // 快速加载，不设置超时
      const audio = uni.createInnerAudioContext();
      audio.src = config.src;
      audio.autoplay = false;

      return new Promise((resolve) => {
        audio.onCanplay(() => {
          this.audios.set(key, audio);
          this.playImmediately(audio, key);
          console.log(`快速加载并播放音频: ${key}`);
          resolve(true);
        });

        audio.onError(() => {
          console.error(`快速加载音频 ${key} 失败`);
          audio.destroy();
          resolve(false);
        });
      });
    } catch (error) {
      console.error(`快速加载音频 ${key} 异常:`, error);
      return false;
    }
  }

  // 检查音频对象是否有效
  isAudioValid(audio) {
    return audio && 
           typeof audio.stop === 'function' && 
           typeof audio.play === 'function' &&
           typeof audio.seek === 'function';
  }

  // 预加载特定音频（按需预加载）
  preloadSpecific(key) {
    const config = this.audioConfig[key];
    if (config && !this.audios.has(key)) {
      return this.preloadAudio(key, config.src);
    }
    return Promise.resolve();
  }
}

// 创建全局单例实例
const audioManager = new AudioManager();

// 立即挂载到全局，不等待初始化
uni.$audioManager = audioManager;

export default audioManager;