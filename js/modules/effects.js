/**
 * Модуль интерактивных эффектов - магнитные кнопки, tilt-эффект и параллакс
 */

import { throttle, handleError, addEventListenerSafe } from '../utils/utils.js';

class EffectsManager {
    constructor() {
        this.magneticBtn = document.querySelector('.magnetic-btn');
        this.heroTiltImage = document.getElementById('hero-tilt-image');
        this.featuredParallaxImage = document.getElementById('featured-parallax-image');
        
        // Кэшируем размеры элементов
        this.magneticBoundingRect = null;
        this.tiltBoundingRect = null;
        
        // Оптимизированные обработчики
        this.throttledParallaxHandler = throttle(this.handleParallax.bind(this), 16); // ~60fps
        this.throttledResizeHandler = throttle(this.handleResize.bind(this), 250);
        
        this.init();
    }

    /**
     * Инициализация модуля эффектов
     */
    init() {
        try {
            this.initMagneticEffect();
            this.initTiltEffect();
            this.initParallaxEffect();
            this.bindGlobalEvents();
        } catch (error) {
            handleError(error, 'EffectsManager initialization');
        }
    }

    /**
     * Привязка глобальных обработчиков событий
     */
    bindGlobalEvents() {
        // Обработка изменения размера окна
        window.addEventListener('resize', this.throttledResizeHandler, { passive: true });
        
        // Сброс кэша размеров при изменении ориентации
        window.addEventListener('orientationchange', () => {
            setTimeout(() => {
                this.clearBoundingRects();
            }, 100);
        }, { passive: true });
    }

    /**
     * Инициализация магнитного эффекта для кнопки
     */
    initMagneticEffect() {
        if (!this.magneticBtn) {
            console.log('EffectsManager: Magnetic button not found');
            return;
        }

        try {
            const strength = 40; // максимальное смещение в пикселях
            
            const handleMagneticMove = (e) => {
                this.updateMagneticBoundingRect();
                
                let x, y;
                if (e.touches && e.touches.length) {
                    x = e.touches[0].clientX;
                    y = e.touches[0].clientY;
                } else {
                    x = e.clientX;
                    y = e.clientY;
                }
                
                const btnCenterX = this.magneticBoundingRect.left + this.magneticBoundingRect.width / 2;
                const btnCenterY = this.magneticBoundingRect.top + this.magneticBoundingRect.height / 2;
                const dx = x - btnCenterX;
                const dy = y - btnCenterY;
                
                // Ограничиваем смещение радиусом strength
                const dist = Math.sqrt(dx * dx + dy * dy);
                let mx = dx, my = dy;
                
                if (dist > strength) {
                    const angle = Math.atan2(dy, dx);
                    mx = Math.cos(angle) * strength;
                    my = Math.sin(angle) * strength;
                }
                
                this.magneticBtn.style.transform = `translate(${mx}px, ${my}px)`;
                this.magneticBtn.classList.add('is-magnetic');
            };

            const handleMagneticLeave = () => {
                this.magneticBtn.style.transform = '';
                this.magneticBtn.classList.remove('is-magnetic');
                this.magneticBoundingRect = null;
            };

            // Привязка событий
            addEventListenerSafe(this.magneticBtn, 'mousemove', handleMagneticMove);
            addEventListenerSafe(this.magneticBtn, 'mouseleave', handleMagneticLeave);
            addEventListenerSafe(this.magneticBtn, 'touchmove', handleMagneticMove, { passive: false });
            addEventListenerSafe(this.magneticBtn, 'touchend', handleMagneticLeave);
            addEventListenerSafe(this.magneticBtn, 'blur', handleMagneticLeave);

        } catch (error) {
            handleError(error, 'Magnetic effect initialization');
        }
    }

    /**
     * Инициализация tilt-эффекта для hero изображения
     */
    initTiltEffect() {
        if (!this.heroTiltImage) {
            console.log('EffectsManager: Hero tilt image not found');
            return;
        }

        try {
            const maxTilt = 18; // градусов
            const perspective = 900; // пикселей

            const setTilt = (x, y) => {
                this.updateTiltBoundingRect();
                
                const centerX = this.tiltBoundingRect.left + this.tiltBoundingRect.width / 2;
                const centerY = this.tiltBoundingRect.top + this.tiltBoundingRect.height / 2;
                const dx = x - centerX;
                const dy = y - centerY;
                const percentX = dx / (this.tiltBoundingRect.width / 2);
                const percentY = dy / (this.tiltBoundingRect.height / 2);
                
                // Ограничиваем проценты
                const clampedPercentX = Math.max(-1, Math.min(1, percentX));
                const clampedPercentY = Math.max(-1, Math.min(1, percentY));
                
                const tiltX = clampedPercentY * maxTilt;
                const tiltY = -clampedPercentX * maxTilt;
                
                this.heroTiltImage.style.transform = 
                    `perspective(${perspective}px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
                this.heroTiltImage.style.transition = 'transform 0.15s cubic-bezier(.22,1,.36,1)';
            };

            const handleMouseMove = (e) => {
                setTilt(e.clientX, e.clientY);
            };

            const handleMouseLeave = () => {
                this.heroTiltImage.style.transform = '';
                this.heroTiltImage.style.transition = 'transform 0.35s cubic-bezier(.22,1,.36,1)';
                this.tiltBoundingRect = null;
            };

            const handleFocus = () => {
                // При фокусе с клавиатуры делаем небольшой наклон
                this.heroTiltImage.style.transform = 
                    `perspective(${perspective}px) rotateX(6deg) rotateY(-6deg)`;
                this.heroTiltImage.style.transition = 'transform 0.25s cubic-bezier(.22,1,.36,1)';
            };

            const handleKeydown = (e) => {
                if (e.key === 'Escape') {
                    handleMouseLeave();
                }
            };

            // Привязка событий
            addEventListenerSafe(this.heroTiltImage, 'mousemove', handleMouseMove);
            addEventListenerSafe(this.heroTiltImage, 'mouseleave', handleMouseLeave);
            addEventListenerSafe(this.heroTiltImage, 'focus', handleFocus);
            addEventListenerSafe(this.heroTiltImage, 'blur', handleMouseLeave);
            addEventListenerSafe(this.heroTiltImage, 'keydown', handleKeydown);

        } catch (error) {
            handleError(error, 'Tilt effect initialization');
        }
    }

    /**
     * Инициализация параллакс-эффекта
     */
    initParallaxEffect() {
        if (!this.featuredParallaxImage) {
            console.log('EffectsManager: Featured parallax image not found');
            return;
        }

        try {
            // Привязка обработчика скролла
            window.addEventListener('scroll', this.throttledParallaxHandler, { passive: true });
            
            // Инициальный вызов
            this.handleParallax();

        } catch (error) {
            handleError(error, 'Parallax effect initialization');
        }
    }

    /**
     * Обработка параллакс-эффекта
     */
    handleParallax() {
        if (!this.featuredParallaxImage) return;

        try {
            const container = this.featuredParallaxImage.closest('.features__image');
            if (!container) return;

            const parallaxStrength = 80; // пикселей
            const containerRect = container.getBoundingClientRect();
            const windowHeight = window.innerHeight;
            
            // Проверяем, виден ли контейнер на экране
            if (containerRect.bottom > 0 && containerRect.top < windowHeight) {
                // Центр контейнера относительно viewport
                const containerCenter = containerRect.top + containerRect.height / 2;
                const viewportCenter = windowHeight / 2;
                
                // Процент: -1 (вверху экрана), 0 (по центру), 1 (внизу экрана)
                const percent = (containerCenter - viewportCenter) / (windowHeight / 2);
                const clampedPercent = Math.max(-1, Math.min(1, percent));
                const translateY = clampedPercent * parallaxStrength;
                
                this.featuredParallaxImage.style.transform = `translateY(${translateY}px)`;
                this.featuredParallaxImage.style.willChange = 'transform';
            } else {
                // Сбрасываем transform, если элемент не виден
                this.featuredParallaxImage.style.transform = '';
                this.featuredParallaxImage.style.willChange = 'auto';
            }
        } catch (error) {
            handleError(error, 'Parallax handling');
        }
    }

    /**
     * Обновление кэшированного bounding rect для магнитной кнопки
     */
    updateMagneticBoundingRect() {
        if (!this.magneticBoundingRect && this.magneticBtn) {
            this.magneticBoundingRect = this.magneticBtn.getBoundingClientRect();
        }
    }

    /**
     * Обновление кэшированного bounding rect для tilt изображения
     */
    updateTiltBoundingRect() {
        if (!this.tiltBoundingRect && this.heroTiltImage) {
            this.tiltBoundingRect = this.heroTiltImage.getBoundingClientRect();
        }
    }

    /**
     * Очистка кэшированных размеров элементов
     */
    clearBoundingRects() {
        this.magneticBoundingRect = null;
        this.tiltBoundingRect = null;
    }

    /**
     * Обработка изменения размера окна
     */
    handleResize() {
        this.clearBoundingRects();
        
        // Перезапускаем параллакс при изменении размера
        if (this.featuredParallaxImage) {
            this.handleParallax();
        }
    }

    /**
     * Включение/отключение эффектов на основе предпочтений пользователя
     */
    toggleEffectsBasedOnMotionPreference() {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        if (prefersReducedMotion) {
            this.disableEffects();
        } else {
            this.enableEffects();
        }
    }

    /**
     * Отключение всех эффектов
     */
    disableEffects() {
        // Останавливаем параллакс
        window.removeEventListener('scroll', this.throttledParallaxHandler);
        
        // Сбрасываем трансформации
        if (this.magneticBtn) {
            this.magneticBtn.style.transform = '';
        }
        if (this.heroTiltImage) {
            this.heroTiltImage.style.transform = '';
        }
        if (this.featuredParallaxImage) {
            this.featuredParallaxImage.style.transform = '';
        }
    }

    /**
     * Включение всех эффектов
     */
    enableEffects() {
        // Запускаем параллакс
        window.addEventListener('scroll', this.throttledParallaxHandler, { passive: true });
        this.handleParallax();
    }

    /**
     * Получение информации о состоянии эффектов
     * @returns {object} - объект с информацией о состоянии
     */
    getEffectsState() {
        return {
            magneticButton: !!this.magneticBtn,
            tiltImage: !!this.heroTiltImage,
            parallaxImage: !!this.featuredParallaxImage,
            prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        };
    }

    /**
     * Уничтожение модуля
     */
    destroy() {
        // Удаляем обработчики событий
        window.removeEventListener('scroll', this.throttledParallaxHandler);
        window.removeEventListener('resize', this.throttledResizeHandler);
        
        // Сбрасываем все трансформации
        this.disableEffects();
        
        // Очищаем кэш
        this.clearBoundingRects();
    }
}

// Экспортируем класс и функцию инициализации
export default EffectsManager;

/**
 * Инициализация менеджера эффектов
 * @returns {EffectsManager} - экземпляр класса EffectsManager
 */
export const initEffects = () => {
    return new EffectsManager();
};
