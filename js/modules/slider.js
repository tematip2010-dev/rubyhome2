/**
 * Модуль слайдера отзывов - инициализация и управление Swiper
 */

import { debounce, handleError } from '../utils/utils.js';

class ReviewsSlider {
    constructor() {
        this.swiperContainer = document.querySelector('.reviews-swiper');
        this.swiper = null;
        this.debouncedHeightUpdate = debounce(this.equalizeCardHeights.bind(this), 300);
        
        this.init();
    }

    /**
     * Инициализация слайдера
     */
    init() {
        try {
            if (!this.swiperContainer) {
                console.warn('ReviewsSlider: Swiper container not found');
                return;
            }

            // Проверяем наличие Swiper в глобальной области
            if (typeof Swiper === 'undefined') {
                console.error('ReviewsSlider: Swiper library not loaded');
                return;
            }

            this.initSwiper();
            this.bindEvents();
            
            // Выравниваем высоту карточек после инициализации
            setTimeout(() => this.equalizeCardHeights(), 100);
        } catch (error) {
            handleError(error, 'ReviewsSlider initialization');
        }
    }

    /**
     * Инициализация Swiper с настройками
     */
    initSwiper() {
        this.swiper = new Swiper('.reviews-swiper', {
            slidesPerView: 1,
            spaceBetween: 30,
            grabCursor: true,
            mousewheel: false, // Отключаем прокрутку колесом мыши
            keyboard: {
                enabled: true,
            },
            pagination: {
                el: '.swiper-pagination',
                clickable: true,
            },
            // Настройки доступности
            a11y: {
                prevSlideMessage: 'Previous review',
                nextSlideMessage: 'Next review',
                firstSlideMessage: 'This is the first review',
                lastSlideMessage: 'This is the last review',
                paginationBulletMessage: 'Go to review {{index}}',
            },
            // Настройки сенсорного управления
            touchEventsTarget: 'container',
            touchRatio: 1,
            touchAngle: 45,
            simulateTouch: true,
            threshold: 5,
            autoHeight: false, // Отключаем автовысоту для равной высоты карточек
            // Адаптивные настройки
            breakpoints: {
                // Для экранов >= 768px показываем 2 слайда
                768: {
                    slidesPerView: 2,
                    spaceBetween: 30
                }
            },
            // Обработчики событий Swiper
            on: {
                slideChange: () => {
                    this.onSlideChange();
                },
                resize: () => {
                    this.debouncedHeightUpdate();
                }
            }
        });
    }

    /**
     * Привязка обработчиков событий
     */
    bindEvents() {
        // Обработка изменения размера окна
        window.addEventListener('resize', this.debouncedHeightUpdate, { passive: true });
        
        // Обработка загрузки изображений в слайдах
        const images = this.swiperContainer.querySelectorAll('img');
        images.forEach(img => {
            if (!img.complete) {
                img.addEventListener('load', this.debouncedHeightUpdate, { once: true });
            }
        });
    }

    /**
     * Выравнивание высоты всех карточек отзывов
     */
    equalizeCardHeights() {
        try {
            const slides = document.querySelectorAll('.review-card');
            if (slides.length === 0) return;

            let maxHeight = 0;
            
            // Сбрасываем высоту для корректного измерения
            slides.forEach(slide => {
                slide.style.height = 'auto';
            });
            
            // Находим максимальную высоту
            slides.forEach(slide => {
                const height = slide.offsetHeight;
                if (height > maxHeight) {
                    maxHeight = height;
                }
            });
            
            // Устанавливаем одинаковую высоту для всех карточек
            slides.forEach(slide => {
                slide.style.height = `${maxHeight}px`;
            });

            // Обновляем Swiper после изменения высоты
            if (this.swiper) {
                this.swiper.update();
            }
        } catch (error) {
            handleError(error, 'ReviewsSlider height equalization');
        }
    }

    /**
     * Обработчик смены слайда
     */
    onSlideChange() {
        try {
            // Можно добавить аналитику или другую логику при смене слайда
            const activeIndex = this.swiper.activeIndex;
            const totalSlides = this.swiper.slides.length;
            
            console.log(`Slide changed: ${activeIndex + 1}/${totalSlides}`);
            
            // Обновляем высоту карточек при необходимости
            this.debouncedHeightUpdate();
        } catch (error) {
            handleError(error, 'ReviewsSlider slide change handling');
        }
    }

    /**
     * Переход к конкретному слайду
     * @param {number} index - индекс слайда
     */
    goToSlide(index) {
        if (this.swiper && typeof index === 'number') {
            this.swiper.slideTo(index);
        }
    }

    /**
     * Переход к следующему слайду
     */
    nextSlide() {
        if (this.swiper) {
            this.swiper.slideNext();
        }
    }

    /**
     * Переход к предыдущему слайду
     */
    prevSlide() {
        if (this.swiper) {
            this.swiper.slidePrev();
        }
    }

    /**
     * Получение информации о текущем состоянии слайдера
     * @returns {object} - объект с информацией о слайдере
     */
    getSliderInfo() {
        if (!this.swiper) return null;
        
        return {
            activeIndex: this.swiper.activeIndex,
            slides: this.swiper.slides.length,
            isBeginning: this.swiper.isBeginning,
            isEnd: this.swiper.isEnd
        };
    }

    /**
     * Уничтожение слайдера
     */
    destroy() {
        if (this.swiper) {
            this.swiper.destroy(true, true);
            this.swiper = null;
        }
        
        window.removeEventListener('resize', this.debouncedHeightUpdate);
    }
}

// Экспортируем класс и функцию инициализации
export default ReviewsSlider;

/**
 * Инициализация слайдера отзывов
 * @returns {ReviewsSlider} - экземпляр класса ReviewsSlider
 */
export const initSlider = () => {
    return new ReviewsSlider();
};
