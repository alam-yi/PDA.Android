/**
 * 防抖函数
 * @param {Function} func 要执行的函数
 * @param {number} wait 延迟毫秒数
 * @param {boolean} immediate 是否立即执行
 * @returns {Function}
 */
export function debounce(fn, delay = 600) {
  let timer = null;
  return function(...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

export default {
    debounce
};