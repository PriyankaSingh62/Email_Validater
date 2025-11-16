class EmailValidator {
    constructor() {
        this.emailInput = document.getElementById('emailInput');
        this.validateBtn = document.getElementById('validateBtn');
        this.result = document.getElementById('result');
        this.validationDetails = document.getElementById('validationDetails');
        
        this.initializeEventListeners();
        this.initializeRealTimeValidation();
    }
    
    initializeEventListeners() {
        this.validateBtn.addEventListener('click', () => this.validateEmail());
        this.emailInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.validateEmail();
            }
        });
    }
    
    initializeRealTimeValidation() {
        this.emailInput.addEventListener('input', () => {
            const email = this.emailInput.value.trim();
            if (email.length > 0) {
                this.performRealTimeValidation(email);
            } else {
                this.resetValidationDetails();
            }
        });
    }
    
    validateEmail() {
        const email = this.emailInput.value.trim();
        
        if (!email) {
            this.showResult('Please enter an email address', 'error');
            return;
        }
        
        this.showResult('Validating...', 'info');
        
        setTimeout(() => {
            const validationResult = this.performFullValidation(email);
            this.displayValidationResult(validationResult);
        }, 500);
    }
    
    performRealTimeValidation(email) {
        const checks = {
            format: this.validateFormat(email),
            length: this.validateLength(email),
            specialChars: this.validateSpecialCharacters(email)
        };
        
        this.updateValidationDetails(checks);
    }
    
    performFullValidation(email) {
        const checks = {
            format: this.validateFormat(email),
            length: this.validateLength(email),
            specialChars: this.validateSpecialCharacters(email),
            domain: this.validateDomain(email)
        };
        
        const isValid = Object.values(checks).every(check => check.isValid);
        
        return {
            isValid,
            checks,
            message: isValid ? 'Email is valid!' : 'Email validation failed',
            errors: Object.values(checks).filter(check => !check.isValid).map(check => check.message)
        };
    }
    
    validateFormat(email) {
        const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
        const isValid = emailRegex.test(email);
        
        return {
            isValid,
            message: isValid ? 'Valid email format' : 'Invalid email format'
        };
    }
    
    validateLength(email) {
        const localPart = email.split('@')[0];
        const domainPart = email.split('@')[1] || '';
        
        const isValid = email.length <= 254 && 
                       localPart.length <= 64 && 
                       localPart.length >= 1 &&
                       domainPart.length >= 1;
        
        return {
            isValid,
            message: isValid ? 'Appropriate length' : 'Email length is inappropriate'
        };
    }
    
    validateSpecialCharacters(email) {
        const invalidPatterns = [
            /\.\./,  // consecutive dots
            /^\./,   // starts with dot
            /\.$/,   // ends with dot
            /^@/,    // starts with @
            /@.*@/   // multiple @ symbols
        ];
        
        const hasInvalidChars = invalidPatterns.some(pattern => pattern.test(email));
        
        return {
            isValid: !hasInvalidChars,
            message: !hasInvalidChars ? 'No invalid special characters' : 'Contains invalid special characters'
        };
    }
    
    validateDomain(email) {
        const domain = email.split('@')[1];
        if (!domain) {
            return { isValid: false, message: 'No domain found' };
        }
        
        const domainParts = domain.split('.');
        const hasValidTLD = domainParts.length >= 2 && domainParts[domainParts.length - 1].length >= 2;
        const hasValidDomain = domainParts.every(part => part.length > 0);
        
        const commonDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com'];
        const isCommonDomain = commonDomains.some(common => domain.toLowerCase().includes(common));
        
        return {
            isValid: hasValidTLD && hasValidDomain,
            message: hasValidTLD && hasValidDomain ? 'Domain appears valid' : 'Invalid domain structure',
            isCommon: isCommonDomain
        };
    }
    
    updateValidationDetails(checks) {
        this.updateCheckElement('formatCheck', checks.format.isValid);
        this.updateCheckElement('lengthCheck', checks.length.isValid);
        this.updateCheckElement('specialCharCheck', checks.specialChars.isValid);
        
        if (checks.domain !== undefined) {
            this.updateCheckElement('domainCheck', checks.domain.isValid);
        }
    }
    
    updateCheckElement(elementId, isValid) {
        const element = document.getElementById(elementId);
        if (element) {
            if (isValid) {
                element.classList.add('valid');
            } else {
                element.classList.remove('valid');
            }
        }
    }
    
    resetValidationDetails() {
        const checkElements = ['formatCheck', 'domainCheck', 'lengthCheck', 'specialCharCheck'];
        checkElements.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.classList.remove('valid');
            }
        });
    }
    
    displayValidationResult(result) {
        if (result.isValid) {
            this.showResult(result.message, 'success');
            this.updateValidationDetails(result.checks);
        } else {
            this.showResult(result.message, 'error');
            this.updateValidationDetails(result.checks);
            
            if (result.errors.length > 0) {
                setTimeout(() => {
                    this.showResult(result.errors.join(', '), 'error');
                }, 2000);
            }
        }
    }
    
    showResult(message, type) {
        this.result.textContent = message;
        this.result.className = `result ${type}`;
        
        if (type === 'success') {
            this.emailInput.style.borderColor = '#28a745';
        } else if (type === 'error') {
            this.emailInput.style.borderColor = '#dc3545';
        } else {
            this.emailInput.style.borderColor = '#667eea';
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new EmailValidator();
});