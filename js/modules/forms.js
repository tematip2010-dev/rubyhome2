/**
 * Модуль форм - валидация и отправка форм с обработкой ошибок
 */

import { handleError, delay } from '../utils/utils.js';

class FormsManager {
    constructor() {
        this.subscribeForm = document.getElementById('subscribe-form');
        this.requestForm = document.getElementById('request-form');
        
        this.init();
    }

    /**
     * Инициализация модуля форм
     */
    init() {
        try {
            this.initSubscribeForm();
            this.initRequestForm();
        } catch (error) {
            handleError(error, 'FormsManager initialization', true);
        }
    }

    /**
     * Инициализация формы подписки
     */
    initSubscribeForm() {
        if (!this.subscribeForm) return;

        try {
            const emailInput = document.getElementById('subscribe-email');
            const errorEl = document.getElementById('email-error');

            if (!emailInput || !errorEl) {
                console.warn('Subscribe form elements not found');
                return;
            }

            this.bindSubscribeFormEvents(emailInput, errorEl);
        } catch (error) {
            handleError(error, 'Subscribe form initialization');
        }
    }

    /**
     * Привязка событий для формы подписки
     * @param {HTMLElement} emailInput - поле email
     * @param {HTMLElement} errorEl - элемент для отображения ошибок
     */
    bindSubscribeFormEvents(emailInput, errorEl) {
        const showError = (message) => {
            errorEl.textContent = message;
            emailInput.setAttribute('aria-invalid', message ? 'true' : 'false');
        };

        const handleInput = () => {
            const message = this.validateEmail(emailInput.value.trim());
            showError(message);
        };

        // Обработчики событий
        emailInput.addEventListener('input', handleInput);
        emailInput.addEventListener('blur', handleInput);
        emailInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.subscribeForm.requestSubmit();
            }
        });

        // Обработка отправки формы
        this.subscribeForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.handleSubscribeSubmit(emailInput, errorEl, showError);
        });
    }

    /**
     * Обработка отправки формы подписки
     * @param {HTMLElement} emailInput - поле email
     * @param {HTMLElement} errorEl - элемент для отображения ошибок
     * @param {Function} showError - функция отображения ошибок
     */
    async handleSubscribeSubmit(emailInput, errorEl, showError) {
        try {
            const email = emailInput.value.trim();
            const validationMessage = this.validateEmail(email);
            
            if (validationMessage) {
                showError(validationMessage);
                return;
            }

            showError('');
            const button = this.subscribeForm.querySelector('.cta__button');
            
            if (button) {
                button.disabled = true;
                button.textContent = 'Sending...';
            }

            // Имитация отправки с обработкой ошибок
            try {
                await this.simulateFormSubmission(email, 'subscribe');
                
                if (button) {
                    button.textContent = 'Success!';
                }
                
                await delay(500);
                alert('Your email has been sent');
                this.subscribeForm.reset();
                
            } catch (submitError) {
                showError('Failed to send. Please try again.');
                console.error('Subscribe form submission error:', submitError);
            } finally {
                if (button) {
                    button.disabled = false;
                    button.textContent = 'Subscribe';
                }
            }
        } catch (error) {
            handleError(error, 'Subscribe form submission');
        }
    }

    /**
     * Инициализация формы запроса
     */
    initRequestForm() {
        if (!this.requestForm) return;

        try {
            const nameInput = document.getElementById('req-name');
            const phoneInput = document.getElementById('req-phone');
            const emailInput = document.getElementById('req-email');
            const consentInput = this.requestForm.querySelector('input[name="consent"]');
            const consentError = document.getElementById('req-consent-error');

            if (!nameInput || !phoneInput || !emailInput) {
                console.warn('Request form inputs not found');
                return;
            }

            this.bindRequestFormEvents(nameInput, phoneInput, emailInput, consentInput, consentError);
        } catch (error) {
            handleError(error, 'Request form initialization');
        }
    }

    /**
     * Привязка событий для формы запроса
     */
    bindRequestFormEvents(nameInput, phoneInput, emailInput, consentInput, consentError) {
        // Настройка валидации для каждого поля
        this.bindValidation(nameInput, this.validateName);
        this.bindValidation(phoneInput, this.validatePhone);
        this.bindValidation(emailInput, this.validateEmailOptional);

        // Маска для телефона
        this.setupPhoneMask(phoneInput);

        // Обработка отправки формы
        this.requestForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.handleRequestSubmit(nameInput, phoneInput, emailInput, consentInput, consentError);
        });
    }

    /**
     * Настройка маски для телефона
     * @param {HTMLElement} phoneInput - поле телефона
     */
    setupPhoneMask(phoneInput) {
        const handlePhoneInput = (e) => {
            const digits = e.target.value.replace(/\D/g, '');
            const ensured = digits.startsWith('7') ? digits : ('7' + digits.replace(/^7/, ''));
            e.target.value = this.formatPhone(ensured);
        };

        phoneInput.addEventListener('input', handlePhoneInput);
        phoneInput.addEventListener('focus', () => {
            if (!phoneInput.value) phoneInput.value = '+7 (';
        });
        phoneInput.addEventListener('blur', () => {
            if (phoneInput.value === '+7 (') phoneInput.value = '';
        });
    }

    /**
     * Привязка валидации к полю ввода
     * @param {HTMLElement} input - поле ввода
     * @param {Function} validator - функция валидации
     */
    bindValidation(input, validator) {
        if (!input) return;

        const runValidation = () => {
            const message = validator.call(this, input.value.trim());
            this.setError(input, message);
        };

        input.addEventListener('input', runValidation);
        input.addEventListener('blur', runValidation);
    }

    /**
     * Обработка отправки формы запроса
     */
    async handleRequestSubmit(nameInput, phoneInput, emailInput, consentInput, consentError) {
        try {
            // Валидация всех полей
            const nameErr = this.validateName(nameInput.value.trim());
            const phoneErr = this.validatePhone(phoneInput.value.trim());
            const emailErr = this.validateEmailOptional(emailInput.value.trim());
            const consentErr = consentInput && !consentInput.checked ? 'Please agree to the policy' : '';

            // Отображение ошибок
            this.setError(nameInput, nameErr);
            this.setError(phoneInput, phoneErr);
            this.setError(emailInput, emailErr);
            
            if (consentInput) {
                consentInput.setAttribute('aria-invalid', consentErr ? 'true' : 'false');
                if (consentError) consentError.textContent = consentErr;
            }

            // Если есть ошибки, не отправляем форму
            if (nameErr || phoneErr || emailErr || consentErr) {
                return;
            }

            const submitBtn = this.requestForm.querySelector('.modal-form__submit');
            
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Sending...';
            }

            try {
                // Имитация отправки формы
                const formData = {
                    name: nameInput.value.trim(),
                    phone: phoneInput.value.trim(),
                    email: emailInput.value.trim()
                };

                await this.simulateFormSubmission(formData, 'request');
                
                if (submitBtn) {
                    submitBtn.textContent = 'Success!';
                }

                await delay(300);
                
                // Очистка формы и ошибок
                this.requestForm.reset();
                if (consentError) consentError.textContent = '';
                
                // Закрытие модального окна будет обработано в modal.js
                const event = new CustomEvent('formSubmitSuccess', { detail: { type: 'request' } });
                document.dispatchEvent(event);

            } catch (submitError) {
                console.error('Request form submission error:', submitError);
                alert('Failed to send request. Please try again.');
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Submit';
                }
            }
        } catch (error) {
            handleError(error, 'Request form submission');
        }
    }

    /**
     * Имитация отправки формы на сервер
     * @param {string|object} data - данные формы
     * @param {string} type - тип формы
     * @returns {Promise} - промис отправки
     */
    async simulateFormSubmission(data, type) {
        // Имитация времени отправки
        await delay(1000 + Math.random() * 500);
        
        // Имитация возможной ошибки сети (5% вероятность)
        if (Math.random() < 0.05) {
            throw new Error('Network error occurred');
        }
        
        console.log(`Form ${type} submitted:`, data);
        return { success: true, data };
    }

    /**
     * Установка ошибки для поля ввода
     * @param {HTMLElement} input - поле ввода
     * @param {string} message - сообщение об ошибке
     */
    setError(input, message) {
        const error = input.parentElement.querySelector('.modal-form__error');
        if (error) {
            error.textContent = message || '';
        }
        input.setAttribute('aria-invalid', message ? 'true' : 'false');
    }

    /**
     * Валидация email (обязательное поле)
     * @param {string} value - значение email
     * @returns {string} - сообщение об ошибке или пустая строка
     */
    validateEmail(value) {
        if (!value) {
            return 'Please enter your email address';
        }
        const emailRegex = /^[\w.!#$%&'*+/=?`{|}~^-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
        return emailRegex.test(value) ? '' : 'Please enter a valid email address';
    }

    /**
     * Валидация email (необязательное поле)
     * @param {string} value - значение email
     * @returns {string} - сообщение об ошибке или пустая строка
     */
    validateEmailOptional(value) {
        if (!value) return '';
        const emailRegex = /^[\w.!#$%&'*+/=?`{|}~^-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
        return emailRegex.test(value) ? '' : 'Enter a valid email';
    }

    /**
     * Валидация имени
     * @param {string} value - значение имени
     * @returns {string} - сообщение об ошибке или пустая строка
     */
    validateName(value) {
        if (!value) return 'Please enter your name';
        
        const specials = value.match(/[^A-Za-zА-Яа-яЁё\s\-']/g);
        if (specials && specials.length > 1) {
            return 'Use no more than 1 special symbol';
        }
        
        const nameRegex = /^[A-Za-zА-Яа-яЁё\s\-']+$/;
        return nameRegex.test(value) ? '' : 'Only letters, spaces, - and \' allowed';
    }

    /**
     * Форматирование номера телефона
     * @param {string} digits - цифры телефона
     * @returns {string} - отформатированный номер
     */
    formatPhone(digits) {
        const d = digits.replace(/\D/g, '').replace(/^8/, '7');
        const parts = ['+7'];
        if (d.length > 1) parts.push(' (' + d.slice(1, 4));
        if (d.length >= 4) parts[parts.length - 1] += ')';
        if (d.length > 4) parts.push(' ' + d.slice(4, 7));
        if (d.length > 7) parts.push('-' + d.slice(7, 9));
        if (d.length > 9) parts.push('-' + d.slice(9, 11));
        return parts.join('');
    }

    /**
     * Валидация телефона
     * @param {string} value - значение телефона
     * @returns {string} - сообщение об ошибке или пустая строка
     */
    validatePhone(value) {
        const regex = /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/;
        return regex.test(value) ? '' : 'Enter phone in format +7 (999) 999-99-99';
    }

    /**
     * Уничтожение модуля
     */
    destroy() {
        // Здесь можно добавить очистку обработчиков если нужно
    }
}

// Экспортируем класс и функцию инициализации
export default FormsManager;

/**
 * Инициализация менеджера форм
 * @returns {FormsManager} - экземпляр класса FormsManager
 */
export const initForms = () => {
    return new FormsManager();
};
