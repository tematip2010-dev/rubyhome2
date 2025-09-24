/**
 * Модуль навигации - управление активными состояниями при скролле
 */

import { throttle, handleError } from '../utils/utils.js';

class Navigation {
    constructor() {
        this.sections = document.querySelectorAll('section');
        this.navLinks = document.querySelectorAll('.nav__link');
        this.throttledScrollHandler = throttle(this.handleScroll.bind(this), 100);
        
        this.init();
    }

    /**
     * Инициализация модуля навигации
     */
    init() {
        try {
            if (this.sections.length === 0 || this.navLinks.length === 0) {
                console.warn('Navigation: sections or nav links not found');
                return;
            }

            this.bindEvents();
            // Устанавливаем активное состояние при загрузке
            this.handleScroll();
        } catch (error) {
            handleError(error, 'Navigation initialization');
        }
    }

    /**
     * Привязка обработчиков событий
     */
    bindEvents() {
        window.addEventListener('scroll', this.throttledScrollHandler, { passive: true });
        window.addEventListener('resize', this.throttledScrollHandler, { passive: true });
        
        // Обработка кликов по ссылкам навигации
        this.navLinks.forEach(link => {
            link.addEventListener('click', this.handleNavClick.bind(this));
        });
    }

    /**
     * Обработка скролла для определения активной секции
     */
    handleScroll() {
        try {
            let current = '';
            const scrollPosition = window.pageYOffset;
            
            // Определяем текущую активную секцию
            this.sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.clientHeight;
                
                // Учитываем отступ для более точного определения активной секции
                if (scrollPosition >= sectionTop - 200) {
                    current = section.getAttribute('id');
                }
            });

            this.updateActiveNavLink(current);
        } catch (error) {
            handleError(error, 'Navigation scroll handling');
        }
    }

    /**
     * Обновление активного состояния ссылок навигации
     * @param {string} current - ID текущей активной секции
     */
    updateActiveNavLink(current) {
        this.navLinks.forEach(link => {
            link.classList.remove('active');
            
            const href = link.getAttribute('href');
            
            // Сопоставление ссылок с секциями
            const linkToSectionMap = {
                '/': 'hero',
                '/properties': 'properties',
                '/reviews': 'reviews', 
                '/about': 'features',
                '/contact': 'cta'
            };
            
            // Проверяем соответствие ссылки текущей секции
            if (href) {
                // Для якорных ссылок
                if (href.startsWith('#')) {
                    const linkTarget = href.substring(1);
                    if (linkTarget === current) {
                        link.classList.add('active');
                    }
                }
                // Для путевых ссылок
                else if (href.startsWith('/')) {
                    const targetSection = linkToSectionMap[href];
                    if (targetSection === current) {
                        link.classList.add('active');
                    }
                }
            }
        });
    }

    /**
     * Обработка кликов по ссылкам навигации
     * @param {Event} event - событие клика
     */
    handleNavClick(event) {
        try {
            const link = event.currentTarget;
            const href = link.getAttribute('href');
            
            // Обрабатываем якорные ссылки
            if (href && href.startsWith('#')) {
                const targetId = href.substring(1);
                const targetSection = document.getElementById(targetId);
                
                if (targetSection) {
                    event.preventDefault();
                    this.scrollToSection(targetSection, targetId, href);
                }
                return;
            }

            // Обрабатываем внутренние ссылки на секции
            if (href && href.startsWith('/')) {
                event.preventDefault();
                
                const sectionMap = {
                    '/': 'hero',
                    '/properties': 'properties', 
                    '/reviews': 'reviews',
                    '/about': 'features', // About us ведет к секции преимуществ
                    '/contact': 'cta' // Contact us ведет к секции CTA
                };
                
                const targetSectionId = sectionMap[href];
                
                if (targetSectionId) {
                    const targetSection = document.getElementById(targetSectionId);
                    if (targetSection) {
                        const targetHref = `#${targetSectionId}`;
                        this.scrollToSection(targetSection, targetSectionId, targetHref);
                        return;
                    }
                }
                
                // Если страница не найдена, показываем ошибку
                this.handlePageNotFound(href);
            }
        } catch (error) {
            handleError(error, 'Navigation click handling');
        }
    }

    /**
     * Плавный скролл к секции
     * @param {HTMLElement} targetSection - целевая секция
     * @param {string} targetId - ID секции
     * @param {string} href - href для истории
     */
    scrollToSection(targetSection, targetId, href) {
        const offsetTop = targetSection.offsetTop - 100; // Отступ от header
        
        window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
        });
        
        // Обновляем активное состояние сразу
        this.updateActiveNavLink(targetId);
        
        // Обновляем URL без перезагрузки страницы
        if (history.pushState) {
            history.pushState(null, null, href);
        }
    }

    /**
     * Обработка ошибки несуществующей страницы
     * @param {string} href - ссылка на несуществующую страницу
     */
    handlePageNotFound(href) {
        console.warn(`Page not found: ${href}`);
        
        // Показываем уведомление пользователю
        this.showNotification(`Страница "${href}" не найдена. Перенаправляем на главную.`, 'warning');
        
        // Переходим к главной секции
        const heroSection = document.getElementById('hero');
        if (heroSection) {
            this.scrollToSection(heroSection, 'hero', '#hero');
        }
    }

    /**
     * Показать уведомление пользователю
     * @param {string} message - текст сообщения
     * @param {string} type - тип уведомления ('warning', 'error', 'info')
     */
    showNotification(message, type = 'info') {
        // Создаем или получаем контейнер для уведомлений
        let notificationContainer = document.getElementById('notification-container');
        if (!notificationContainer) {
            notificationContainer = document.createElement('div');
            notificationContainer.id = 'notification-container';
            notificationContainer.className = 'notification-container';
            document.body.appendChild(notificationContainer);
        }

        // Создаем уведомление
        const notification = document.createElement('div');
        notification.className = `notification notification--${type}`;
        notification.textContent = message;

        // Добавляем уведомление
        notificationContainer.appendChild(notification);

        // Удаляем уведомление через 4 секунды
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 4000);
    }

    /**
     * Получение текущей активной секции
     * @returns {string} - ID активной секции
     */
    getCurrentSection() {
        let current = '';
        const scrollPosition = window.pageYOffset;
        
        this.sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (scrollPosition >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });
        
        return current;
    }

    /**
     * Программная установка активной секции
     * @param {string} sectionId - ID секции для активации
     */
    setActiveSection(sectionId) {
        this.updateActiveNavLink(sectionId);
    }

    /**
     * Уничтожение модуля - отвязка событий
     */
    destroy() {
        window.removeEventListener('scroll', this.throttledScrollHandler);
        window.removeEventListener('resize', this.throttledScrollHandler);
        
        this.navLinks.forEach(link => {
            link.removeEventListener('click', this.handleNavClick);
        });
    }
}

// Экспортируем класс и функцию инициализации
export default Navigation;

/**
 * Инициализация навигации
 * @returns {Navigation} - экземпляр класса Navigation
 */
export const initNavigation = () => {
    return new Navigation();
};
