/**
 * Модуль модальных окон - управление открытием, закрытием и доступностью
 */

import { getFocusableElements, handleError, addClass, removeClass } from '../utils/utils.js';

class ModalManager {
    constructor() {
        this.modal = document.getElementById('request-modal');
        this.successModal = document.getElementById('success-modal');
        this.activeModal = null;
        this.previousFocus = null;
        
        this.init();
    }

    /**
     * Инициализация модуля модальных окон
     */
    init() {
        try {
            this.bindEvents();
            this.setupTriggers();
            
            // Слушаем событие успешной отправки формы
            document.addEventListener('formSubmitSuccess', this.handleFormSuccess.bind(this));
        } catch (error) {
            handleError(error, 'ModalManager initialization');
        }
    }

    /**
     * Привязка глобальных обработчиков событий
     */
    bindEvents() {
        // Обработка клавиатурных событий
        document.addEventListener('keydown', this.handleKeydown.bind(this));
        
        // Обработка кликов по элементам закрытия
        document.addEventListener('click', this.handleClick.bind(this));
    }

    /**
     * Настройка триггеров для открытия модальных окон
     */
    setupTriggers() {
        const triggerSelectors = [
            '.header__button',
            '.hero__button',
            '.property-card__button'
        ];

        triggerSelectors.forEach(selector => {
            const buttons = document.querySelectorAll(selector);
            buttons.forEach(button => {
                this.bindTriggerEvents(button);
            });
        });
    }

    /**
     * Привязка событий к кнопке-триггеру
     * @param {HTMLElement} button - кнопка-триггер
     */
    bindTriggerEvents(button) {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            this.openModal(this.modal);
        });

        button.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.openModal(this.modal);
            }
        });
    }

    /**
     * Открытие модального окна
     * @param {HTMLElement} modal - элемент модального окна
     */
    openModal(modal) {
        if (!modal) {
            console.warn('ModalManager: Modal element not found');
            return;
        }

        try {
            // Сохраняем ссылку на элемент, который был в фокусе
            this.previousFocus = document.activeElement;
            
            // Закрываем активное модальное окно если оно открыто
            if (this.activeModal && this.activeModal !== modal) {
                this.closeModal(this.activeModal, false);
            }

            this.activeModal = modal;

            // Добавляем классы для анимации
            addClass(modal, 'is-visible');
            
            // Принудительный reflow для корректной анимации
            void modal.offsetWidth;
            
            addClass(modal, 'is-open');
            modal.setAttribute('aria-hidden', 'false');

            // Устанавливаем фокус на первый фокусируемый элемент
            this.setModalFocus(modal);

            // Блокируем скролл страницы
            document.body.style.overflow = 'hidden';
            addClass(document.body, 'modal-open');

            // Запускаем событие открытия модального окна
            const event = new CustomEvent('modalOpened', { detail: { modal } });
            document.dispatchEvent(event);

        } catch (error) {
            handleError(error, 'Modal opening');
        }
    }

    /**
     * Закрытие модального окна
     * @param {HTMLElement} modal - элемент модального окна
     * @param {boolean} restoreFocus - восстанавливать ли фокус
     */
    closeModal(modal, restoreFocus = true) {
        if (!modal) return;

        try {
            removeClass(modal, 'is-open');

            const handleTransitionEnd = (e) => {
                // Проверяем, что событие произошло именно на нужном элементе
                if (e && e.target !== modal.querySelector('.modal__dialog')) return;
                
                removeClass(modal, 'is-visible');
                modal.removeEventListener('transitionend', handleTransitionEnd, true);
                modal.setAttribute('aria-hidden', 'true');
                
                // Освобождаем скролл страницы
                document.body.style.overflow = '';
                removeClass(document.body, 'modal-open');

                // Восстанавливаем фокус
                if (restoreFocus && this.previousFocus) {
                    this.previousFocus.focus();
                    this.previousFocus = null;
                }

                // Сбрасываем активное модальное окно
                if (this.activeModal === modal) {
                    this.activeModal = null;
                }

                // Запускаем событие закрытия модального окна
                const event = new CustomEvent('modalClosed', { detail: { modal } });
                document.dispatchEvent(event);
            };

            modal.addEventListener('transitionend', handleTransitionEnd, true);
            
            // Fallback на случай, если transition не сработает
            setTimeout(handleTransitionEnd, 300);

        } catch (error) {
            handleError(error, 'Modal closing');
        }
    }

    /**
     * Установка фокуса в модальном окне
     * @param {HTMLElement} modal - элемент модального окна
     */
    setModalFocus(modal) {
        const focusableElements = getFocusableElements(modal);
        if (focusableElements.length > 0) {
            focusableElements[0].focus();
        } else {
            // Если нет фокусируемых элементов, ставим фокус на само модальное окно
            modal.setAttribute('tabindex', '-1');
            modal.focus();
        }
    }

    /**
     * Обработка клавиатурных событий
     * @param {KeyboardEvent} e - событие клавиатуры
     */
    handleKeydown(e) {
        // Проверяем, что модальное окно активно
        if (!this.activeModal) return;

        try {
            switch (e.key) {
                case 'Escape':
                    // Предотвращаем стандартное поведение
                    e.preventDefault();
                    e.stopPropagation();
                    
                    // Закрываем активное модальное окно
                    this.closeModal(this.activeModal);
                    break;
                    
                case 'Tab':
                    // Обрабатываем табуляцию для ловушки фокуса
                    this.handleTabTrap(e);
                    break;
            }
        } catch (error) {
            handleError(error, 'Modal keyboard handling');
        }
    }

    /**
     * Обработка ловушки табуляции в модальном окне
     * @param {KeyboardEvent} e - событие клавиатуры
     */
    handleTabTrap(e) {
        if (!this.activeModal) return;

        const focusableElements = Array.from(getFocusableElements(this.activeModal));
        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
            // Shift + Tab - переход к предыдущему элементу
            if (document.activeElement === firstElement) {
                lastElement.focus();
                e.preventDefault();
            }
        } else {
            // Tab - переход к следующему элементу
            if (document.activeElement === lastElement) {
                firstElement.focus();
                e.preventDefault();
            }
        }
    }

    /**
     * Обработка кликов по документу
     * @param {MouseEvent} e - событие клика
     */
    handleClick(e) {
        const target = e.target;

        // Обработка кликов по кнопкам закрытия
        if (target.closest('[data-close]')) {
            const modal = target.closest('.modal');
            if (modal) {
                this.closeModal(modal);
            }
            return;
        }

        // Обработка кликов по оверлею
        if (target.matches('.modal__overlay') && target.dataset.close === 'overlay') {
            const modal = target.closest('.modal');
            if (modal) {
                this.closeModal(modal);
            }
        }
    }

    /**
     * Обработка успешной отправки формы
     * @param {CustomEvent} e - событие успешной отправки
     */
    async handleFormSuccess(e) {
        try {
            const { type } = e.detail;
            
            if (type === 'request' && this.modal && this.successModal) {
                // Анимированный переход между модальными окнами
                await this.crossfadeModals(this.modal, this.successModal);
                
                // Автоматически закрываем модальное окно успеха через 2 секунды
                setTimeout(() => {
                    this.closeModal(this.successModal);
                }, 2000);
            }
        } catch (error) {
            handleError(error, 'Form success handling');
        }
    }

    /**
     * Плавный переход между модальными окнами
     * @param {HTMLElement} fromModal - исходное модальное окно
     * @param {HTMLElement} toModal - целевое модальное окно
     */
    async crossfadeModals(fromModal, toModal) {
        if (!fromModal || !toModal) return;

        // Небольшая задержка для удержания оверлея
        const overlayHoldMs = 80;
        
        // Закрываем первое модальное окно
        this.closeModal(fromModal, false);
        
        // Открываем второе модальное окно с небольшой задержкой
        setTimeout(() => {
            this.openModal(toModal);
        }, overlayHoldMs);
    }

    /**
     * Получение состояния модальных окон
     * @returns {object} - объект с информацией о состоянии
     */
    getModalState() {
        return {
            activeModal: this.activeModal,
            isModalOpen: !!this.activeModal,
            modalId: this.activeModal?.id || null
        };
    }

    /**
     * Закрытие всех открытых модальных окон
     */
    closeAllModals() {
        const openModals = document.querySelectorAll('.modal.is-open');
        openModals.forEach(modal => {
            this.closeModal(modal);
        });
    }

    /**
     * Уничтожение модуля
     */
    destroy() {
        // Закрываем все модальные окна
        this.closeAllModals();
        
        // Удаляем обработчики событий
        document.removeEventListener('keydown', this.handleKeydown);
        document.removeEventListener('click', this.handleClick);
        document.removeEventListener('formSubmitSuccess', this.handleFormSuccess);
        
        // Восстанавливаем скролл
        document.body.style.overflow = '';
        removeClass(document.body, 'modal-open');
    }
}

// Экспортируем класс и функцию инициализации
export default ModalManager;

/**
 * Инициализация менеджера модальных окон
 * @returns {ModalManager} - экземпляр класса ModalManager
 */
export const initModal = () => {
    return new ModalManager();
};
