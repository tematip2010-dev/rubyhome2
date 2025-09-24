/**
 * Утилитарные функции для оптимизации производительности и общего использования
 */

/**
 * Дебаунс функция - откладывает выполнение функции до тех пор, 
 * пока не пройдет указанное время с момента последнего вызова
 * @param {Function} func - функция для выполнения
 * @param {number} wait - время ожидания в миллисекундах
 * @param {boolean} immediate - выполнить ли функцию сразу при первом вызове
 * @returns {Function} - обернутая функция
 */
export const debounce = (func, wait, immediate = false) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            timeout = null;
            if (!immediate) func.apply(this, args);
        };
        const callNow = immediate && !timeout;
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
        if (callNow) func.apply(this, args);
    };
};

/**
 * Троттл функция - ограничивает частоту выполнения функции
 * @param {Function} func - функция для выполнения
 * @param {number} limit - максимальная частота выполнения в миллисекундах
 * @returns {Function} - обернутая функция
 */
export const throttle = (func, limit) => {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
};

/**
 * Безопасное получение фокусируемых элементов в контейнере
 * @param {Element} root - корневой элемент для поиска
 * @returns {NodeList} - список фокусируемых элементов
 */
export const getFocusableElements = (root) => {
    if (!root) return [];
    return root.querySelectorAll(
        'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
    );
};

/**
 * Обработка ошибок с логированием и уведомлением пользователя
 * @param {Error} error - объект ошибки
 * @param {string} context - контекст, где произошла ошибка
 * @param {boolean} notifyUser - уведомлять ли пользователя
 */
export const handleError = (error, context = '', notifyUser = false) => {
    console.error(`Error in ${context}:`, error);
    
    if (notifyUser) {
        // В реальном приложении здесь может быть toast или другое уведомление
        console.warn('User notification:', error.message);
    }
};

/**
 * Проверка поддержки браузером определенной функции
 * @param {string} feature - название функции для проверки
 * @returns {boolean} - поддерживается ли функция
 */
export const isSupported = (feature) => {
    const features = {
        intersectionObserver: 'IntersectionObserver' in window,
        requestAnimationFrame: 'requestAnimationFrame' in window,
        localStorage: (() => {
            try {
                const test = '__test__';
                localStorage.setItem(test, test);
                localStorage.removeItem(test);
                return true;
            } catch (e) {
                return false;
            }
        })(),
        webp: (() => {
            const canvas = document.createElement('canvas');
            return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
        })()
    };
    
    return features[feature] || false;
};

/**
 * Добавляет класс с проверкой существования элемента
 * @param {Element|string} element - элемент или селектор
 * @param {string} className - класс для добавления
 */
export const addClass = (element, className) => {
    const el = typeof element === 'string' ? document.querySelector(element) : element;
    if (el && !el.classList.contains(className)) {
        el.classList.add(className);
    }
};

/**
 * Удаляет класс с проверкой существования элемента
 * @param {Element|string} element - элемент или селектор
 * @param {string} className - класс для удаления
 */
export const removeClass = (element, className) => {
    const el = typeof element === 'string' ? document.querySelector(element) : element;
    if (el && el.classList.contains(className)) {
        el.classList.remove(className);
    }
};

/**
 * Переключает класс с проверкой существования элемента
 * @param {Element|string} element - элемент или селектор
 * @param {string} className - класс для переключения
 */
export const toggleClass = (element, className) => {
    const el = typeof element === 'string' ? document.querySelector(element) : element;
    if (el) {
        el.classList.toggle(className);
    }
};

/**
 * Безопасное добавление обработчика событий
 * @param {Element|string} element - элемент или селектор
 * @param {string} event - тип события
 * @param {Function} handler - обработчик события
 * @param {object} options - опции addEventListener
 */
export const addEventListenerSafe = (element, event, handler, options = {}) => {
    const el = typeof element === 'string' ? document.querySelector(element) : element;
    if (el && typeof handler === 'function') {
        el.addEventListener(event, handler, options);
    }
};

/**
 * Создает промис, который разрешается через указанное время
 * @param {number} ms - время в миллисекундах
 * @returns {Promise} - промис задержки
 */
export const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Анимирует значение от start до end за указанное время
 * @param {number} start - начальное значение
 * @param {number} end - конечное значение
 * @param {number} duration - продолжительность в миллисекундах
 * @param {Function} callback - функция обратного вызова с текущим значением
 * @param {Function} easing - функция сглаживания (опционально)
 */
export const animate = (start, end, duration, callback, easing = t => t) => {
    const startTime = performance.now();
    const change = end - start;
    
    const step = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = easing(progress);
        const currentValue = start + (change * easedProgress);
        
        callback(currentValue);
        
        if (progress < 1) {
            requestAnimationFrame(step);
        }
    };
    
    requestAnimationFrame(step);
};
