/**
 * Главный файл приложения - точка входа для инициализации всех модулей
 */

// Импорт всех модулей
import { initNavigation } from './modules/navigation.js';
import { initSlider } from './modules/slider.js';
import { initForms } from './modules/forms.js';
import { initModal } from './modules/modal.js';
import { initEffects } from './modules/effects.js';
import { handleError, isSupported } from './utils/utils.js';

class App {
    constructor() {
        this.modules = {};
        this.isInitialized = false;
        
        this.init();
    }

    /**
     * Инициализация приложения
     */
    async init() {
        try {
            // Проверяем готовность DOM
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => {
                    this.startInitialization();
                });
            } else {
                this.startInitialization();
            }
        } catch (error) {
            handleError(error, 'App initialization', true);
        }
    }

    /**
     * Запуск процесса инициализации
     */
    async startInitialization() {
        try {
            console.log('🚀 Starting RubyHome application...');
            
            // Проверяем поддержку браузером необходимых функций
            this.checkBrowserSupport();
            
            // Инициализируем модули последовательно
            await this.initializeModules();
            
            // Инициализируем внешние библиотеки
            this.initializeExternalLibraries();
            
            // Добавляем глобальные обработчики
            this.bindGlobalEvents();
            
            this.isInitialized = true;
            console.log('✅ RubyHome application initialized successfully');
            
            // Уведомляем о готовности приложения
            const event = new CustomEvent('appReady', { detail: { app: this } });
            document.dispatchEvent(event);
            
        } catch (error) {
            handleError(error, 'App startup', true);
        }
    }

    /**
     * Проверка поддержки браузером необходимых функций
     */
    checkBrowserSupport() {
        const requiredFeatures = ['requestAnimationFrame'];
        const missingFeatures = requiredFeatures.filter(feature => !isSupported(feature));
        
        if (missingFeatures.length > 0) {
            console.warn('Browser missing features:', missingFeatures);
            
            // Можно показать уведомление пользователю о неполной поддержке
            this.showBrowserWarning(missingFeatures);
        }
    }

    /**
     * Инициализация всех модулей приложения
     */
    async initializeModules() {
        const moduleInitializers = [
            { name: 'navigation', init: initNavigation },
            { name: 'modal', init: initModal },
            { name: 'forms', init: initForms },
            { name: 'slider', init: initSlider },
            { name: 'effects', init: initEffects }
        ];

        for (const module of moduleInitializers) {
            try {
                console.log(`Initializing ${module.name}...`);
                this.modules[module.name] = module.init();
                console.log(`✓ ${module.name} initialized`);
            } catch (error) {
                console.error(`✗ Failed to initialize ${module.name}:`, error);
                handleError(error, `${module.name} module initialization`);
            }
        }
    }

    /**
     * Инициализация внешних библиотек
     */
    initializeExternalLibraries() {
        // Инициализация AOS (Animate On Scroll)
        this.initAOS();
    }

    /**
     * Инициализация библиотеки AOS
     */
    initAOS() {
        try {
            if (typeof AOS !== 'undefined') {
                AOS.init({
                    duration: 800,
                    easing: 'ease-out-cubic',
                    once: true,
                    offset: 100,
                    delay: 0,
                    disable: false,
                    startEvent: 'DOMContentLoaded',
                    initClassName: 'aos-init',
                    animatedClassName: 'aos-animate',
                    useClassNames: false,
                    disableMutationObserver: false,
                    debounceDelay: 50,
                    throttleDelay: 99
                });
                
                console.log('✓ AOS initialized');
            } else {
                console.warn('AOS library not found');
            }
        } catch (error) {
            handleError(error, 'AOS initialization');
        }
    }

    /**
     * Привязка глобальных обработчиков событий
     */
    bindGlobalEvents() {
        // Обработка ошибок JavaScript
        window.addEventListener('error', (e) => {
            handleError(e.error, 'Global error handler');
        });

        // Обработка необработанных промисов
        window.addEventListener('unhandledrejection', (e) => {
            handleError(e.reason, 'Unhandled promise rejection');
        });

        // Обработка изменений видимости страницы
        document.addEventListener('visibilitychange', () => {
            this.handleVisibilityChange();
        });

        // Обработка изменений онлайн/офлайн статуса
        window.addEventListener('online', () => {
            console.log('App is now online');
        });

        window.addEventListener('offline', () => {
            console.log('App is now offline');
        });
    }

    /**
     * Обработка изменения видимости страницы
     */
    handleVisibilityChange() {
        if (document.hidden) {
            // Страница скрыта - можно приостановить некоторые процессы
            console.log('Page hidden');
        } else {
            // Страница видна - можно возобновить процессы
            console.log('Page visible');
            
            // Обновляем AOS при возвращении на страницу
            if (typeof AOS !== 'undefined') {
                AOS.refresh();
            }
        }
    }

    /**
     * Показ предупреждения о неподдерживаемых функциях браузера
     * @param {Array} missingFeatures - список отсутствующих функций
     */
    showBrowserWarning(missingFeatures) {
        const warningMessage = `Your browser doesn't support some features: ${missingFeatures.join(', ')}. Some functionality may be limited.`;
        
        // В реальном приложении здесь может быть красивое уведомление
        console.warn(warningMessage);
        
        // Можно показать пользователю тост или баннер
        if (confirm(warningMessage + '\n\nWould you like to continue anyway?')) {
            console.log('User chose to continue with limited functionality');
        }
    }

    /**
     * Получение экземпляра модуля
     * @param {string} moduleName - имя модуля
     * @returns {object|null} - экземпляр модуля или null
     */
    getModule(moduleName) {
        return this.modules[moduleName] || null;
    }

    /**
     * Получение состояния приложения
     * @returns {object} - объект с информацией о состоянии
     */
    getAppState() {
        return {
            isInitialized: this.isInitialized,
            modules: Object.keys(this.modules),
            pageVisibility: document.hidden ? 'hidden' : 'visible',
            onlineStatus: navigator.onLine ? 'online' : 'offline'
        };
    }

    /**
     * Перезапуск модуля
     * @param {string} moduleName - имя модуля для перезапуска
     */
    restartModule(moduleName) {
        try {
            const module = this.modules[moduleName];
            if (module && typeof module.destroy === 'function') {
                module.destroy();
            }

            // Перезапускаем модуль
            switch (moduleName) {
                case 'navigation':
                    this.modules[moduleName] = initNavigation();
                    break;
                case 'slider':
                    this.modules[moduleName] = initSlider();
                    break;
                case 'forms':
                    this.modules[moduleName] = initForms();
                    break;
                case 'modal':
                    this.modules[moduleName] = initModal();
                    break;
                case 'effects':
                    this.modules[moduleName] = initEffects();
                    break;
                default:
                    console.warn(`Unknown module: ${moduleName}`);
            }
            
            console.log(`Module ${moduleName} restarted`);
        } catch (error) {
            handleError(error, `Restarting ${moduleName} module`);
        }
    }

    /**
     * Уничтожение приложения
     */
    destroy() {
        try {
            // Уничтожаем все модули
            Object.keys(this.modules).forEach(moduleName => {
                const module = this.modules[moduleName];
                if (module && typeof module.destroy === 'function') {
                    module.destroy();
                }
            });

            // Очищаем модули
            this.modules = {};
            this.isInitialized = false;
            
            console.log('App destroyed');
        } catch (error) {
            handleError(error, 'App destruction');
        }
    }
}

// Создаем глобальный экземпляр приложения
const app = new App();

// Экспортируем для использования в других местах
export default app;

// Делаем доступным в глобальной области для отладки
if (typeof window !== 'undefined') {
    window.RubyHomeApp = app;
}
