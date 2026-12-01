const body = document.body;
const header = document.getElementById("header");
const menuButton = document.querySelector(".hamburger");
const menu = document.getElementById("myLinks");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const FORMSUBMIT_TARGET = "ff821bedc8f0e16a757682506549b754";
const CONTACT_EMAIL = FORMSUBMIT_TARGET.includes("@") ? FORMSUBMIT_TARGET : "nafkotemaye2013m@gmail.com";

/* 1. Footer current year */
document.querySelectorAll("#currentYear").forEach((yearEl) => {
    yearEl.textContent = String(new Date().getFullYear());
});

/* 2. Structural page loader for slow network / server performance */
(function initPageLoader() {
    const loader = document.getElementById("page-loader");
    const statusText = document.getElementById("loader-status");
    const progressFill = document.getElementById("loader-progress-fill");
    const skipButton = document.getElementById("loader-skip");

    if (!loader) {
        body.classList.remove("is-loading");
        return;
    }

    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const isSlowConnection = Boolean(
        connection &&
        (
            connection.saveData ||
            ["slow-2g", "2g", "3g"].includes(connection.effectiveType) ||
            (typeof connection.downlink === "number" && connection.downlink > 0 && connection.downlink < 1.5) ||
            (typeof connection.rtt === "number" && connection.rtt > 400)
        )
    );

    let dismissed = false;
    let progress = 35;

    if (!navigator.onLine && statusText) {
        statusText.textContent = "Offline connection detected — loading available view...";
    } else if (isSlowConnection && statusText) {
        statusText.textContent = "Slow network detected — optimizing page load...";
    }

    const progressTimer = window.setInterval(() => {
        if (dismissed || !progressFill) return;
        progress = Math.min(88, progress + (isSlowConnection ? 6 : 12));
        progressFill.style.width = `${progress}%`;
    }, 300);

    const slowServerTimer = window.setTimeout(() => {
        if (!dismissed && statusText) {
            statusText.textContent = "Server or network is taking longer than usual...";
        }
    }, 900);

    const skipRevealTimer = window.setTimeout(() => {
        if (!dismissed && skipButton) {
            skipButton.classList.add("visible");
        }
    }, 2400);

    function hideLoader() {
        if (dismissed) return;
        dismissed = true;
        window.clearInterval(progressTimer);
        window.clearTimeout(slowServerTimer);
        window.clearTimeout(skipRevealTimer);

        if (progressFill) progressFill.style.width = "100%";
        loader.classList.add("is-hidden");
        body.classList.remove("is-loading");
    }

    if (skipButton) {
        skipButton.addEventListener("click", hideLoader);
    }

    const failsafeTimer = window.setTimeout(hideLoader, 5500);

    const completeLoad = () => {
        window.clearTimeout(failsafeTimer);
        if (isSlowConnection) {
            if (statusText) statusText.textContent = "Ready";
            window.setTimeout(hideLoader, 250);
        } else {
            hideLoader();
        }
    };

    if (document.readyState === "complete") {
        completeLoad();
    } else {
        window.addEventListener("load", completeLoad, { once: true });
    }
})();

/* 3. Theme toggle with localStorage persistence */
function syncThemeButtons(isDarkMode) {
    document.querySelectorAll("[data-theme-toggle]").forEach((toggle) => {
        const icon = toggle.querySelector("i");
        toggle.setAttribute("aria-pressed", String(isDarkMode));
        toggle.setAttribute("aria-label", isDarkMode ? "Switch to light mode" : "Switch to dark mode");
        if (icon) {
            icon.classList.toggle("fa-sun", isDarkMode);
            icon.classList.toggle("fa-moon", !isDarkMode);
        }
    });
}

syncThemeButtons(body.classList.contains("dark-mode"));

document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
        const isDarkMode = body.classList.toggle("dark-mode");
        syncThemeButtons(isDarkMode);
        try {
            localStorage.setItem("portfolio-theme", isDarkMode ? "dark" : "light");
        } catch (error) {}
    });
});

/* 4. Mobile menu */
function setMenuOpen(isOpen) {
    if (!menuButton || !menu) return;

    menu.classList.toggle("open", isOpen);
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
}

if (menuButton && menu) {
    menuButton.addEventListener("click", () => {
        setMenuOpen(menuButton.getAttribute("aria-expanded") !== "true");
    });

    menu.addEventListener("click", (event) => {
        if (event.target.closest("a")) setMenuOpen(false);
    });

    document.addEventListener("click", (event) => {
        if (
            menu.classList.contains("open") &&
            !menu.contains(event.target) &&
            !menuButton.contains(event.target)
        ) {
            setMenuOpen(false);
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") setMenuOpen(false);
    });
}

/* 5. Header scroll state & active section scroll spy */
if (header) {
    const updateHeader = () => {
        header.classList.toggle("scrolled", window.scrollY > 50);
    };

    window.addEventListener("scroll", updateHeader, { passive: true });
    updateHeader();
}

(function initScrollSpy() {
    const sectionNavLinks = Array.from(
        document.querySelectorAll('.nav-links a[href^="#"], #myLinks a[href^="#"]')
    );
    if (!sectionNavLinks.length) return;

    const sectionIds = [...new Set(sectionNavLinks.map((link) => link.getAttribute("href").slice(1)))];
    const sections = sectionIds
        .map((id) => document.getElementById(id))
        .filter(Boolean);

    if (!sections.length) return;

    function setActiveLink(activeId) {
        sectionNavLinks.forEach((link) => {
            const isMatch = link.getAttribute("href") === `#${activeId}`;
            link.classList.toggle("active", isMatch);
            if (isMatch) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    const updateActiveOnScroll = () => {
        const scrollPosition = window.scrollY + (header ? header.offsetHeight : 72) + 90;
        let currentId = sections[0].id;

        sections.forEach((section) => {
            if (scrollPosition >= section.offsetTop) {
                currentId = section.id;
            }
        });

        setActiveLink(currentId);
    };

    window.addEventListener("scroll", updateActiveOnScroll, { passive: true });
    updateActiveOnScroll();
})();

/* 6. Scroll reveal & skill bar progress animation */
(function initScrollAnimations() {
    const revealTargets = Array.from(document.querySelectorAll("[data-reveal]"));
    const skillFills = Array.from(document.querySelectorAll(".skill-fill"));

    function fillSkillBars() {
        skillFills.forEach((fill) => {
            const width = fill.dataset.width;
            if (width) fill.style.width = width;
        });
    }

    if (reducedMotion || !("IntersectionObserver" in window)) {
        revealTargets.forEach((el) => el.classList.add("is-visible"));
        fillSkillBars();
        return;
    }

    const revealObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));

    const skillsSection = document.getElementById("skills");
    if (skillsSection && skillFills.length) {
        const skillsObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    fillSkillBars();
                    observer.unobserve(entry.target);
                });
            },
            { threshold: 0.2 }
        );
        skillsObserver.observe(skillsSection);
    } else {
        fillSkillBars();
    }
})();

/* 7. Hero typing effect */
(function initTypingEffect() {
    const typingEl = document.querySelector("[data-typing-text]");
    if (!typingEl || reducedMotion) return;

    const fullText = typingEl.dataset.typingText || typingEl.textContent.trim();
    if (!fullText) return;

    let charIndex = 0;
    typingEl.textContent = "";

    function typeNext() {
        charIndex += 1;
        typingEl.textContent = fullText.slice(0, charIndex);
        if (charIndex < fullText.length) {
            window.setTimeout(typeNext, 75);
        }
    }

    window.setTimeout(typeNext, 250);
})();

/* 8. Real contact form validation, email existence verification & message sending */
(function initContactForm() {
    const contactForm = document.querySelector(".contact-form");
    if (!contactForm) return;

    const nameInput = contactForm.querySelector("#name");
    const emailInput = contactForm.querySelector("#email");
    const subjectInput = contactForm.querySelector("#subject");
    const messageInput = contactForm.querySelector("#message");
    const submitBtn = contactForm.querySelector("#contactSubmitBtn");
    const statusEl = document.getElementById("contactFormStatus");

    const nameFeedback = document.getElementById("nameFeedback");
    const emailFeedback = document.getElementById("emailFeedback");
    const subjectFeedback = document.getElementById("subjectFeedback");
    const messageFeedback = document.getElementById("messageFeedback");

    const DOMAIN_TYPOS = {
        "gmial.com": "gmail.com",
        "gmai.com": "gmail.com",
        "gamil.com": "gmail.com",
        "gnail.com": "gmail.com",
        "gmail.co": "gmail.com",
        "yaho.com": "yahoo.com",
        "yahooo.com": "yahoo.com",
        "hotmal.com": "hotmail.com",
        "outlok.com": "outlook.com",
        "icloud.co": "icloud.com"
    };

    const BLOCKED_DOMAINS = new Set([
        "example.com",
        "example.org",
        "example.net",
        "test.com",
        "localhost",
        "invalid",
        "mailinator.com",
        "tempmail.com",
        "guerrillamail.com",
        "10minutemail.com",
        "yopmail.com",
        "trashmail.com"
    ]);

    const domainCheckCache = new Map();

    function setFieldState(input, feedbackEl, message, state) {
        if (!input) return;
        input.classList.remove("is-invalid", "is-valid");
        if (state === "error") input.classList.add("is-invalid");
        if (state === "success") input.classList.add("is-valid");

        if (feedbackEl) {
            feedbackEl.textContent = message;
            feedbackEl.classList.remove("is-error", "is-success");
            if (state === "error") feedbackEl.classList.add("is-error");
            if (state === "success") feedbackEl.classList.add("is-success");
        }
    }

    function setStatus(message, type) {
        if (!statusEl) return;
        statusEl.className = type ? `status-${type}` : "";
        statusEl.textContent = message;
    }

    function validateName() {
        const value = nameInput ? nameInput.value.trim() : "";
        if (value.length < 2) {
            setFieldState(nameInput, nameFeedback, "Please enter your name (at least 2 characters).", "error");
            return false;
        }
        setFieldState(nameInput, nameFeedback, "", "success");
        return true;
    }

    function validateSubject() {
        const value = subjectInput ? subjectInput.value.trim() : "";
        if (value.length < 2) {
            setFieldState(subjectInput, subjectFeedback, "Please enter a subject.", "error");
            return false;
        }
        setFieldState(subjectInput, subjectFeedback, "", "success");
        return true;
    }

    function validateMessage() {
        const value = messageInput ? messageInput.value.trim() : "";
        if (value.length < 5) {
            setFieldState(messageInput, messageFeedback, "Please write a message (at least 5 characters).", "error");
            return false;
        }
        setFieldState(messageInput, messageFeedback, "", "success");
        return true;
    }

    async function queryDns(domain, type) {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 4000);

        try {
            const response = await fetch(
                `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=${encodeURIComponent(type)}`,
                { signal: controller.signal }
            );
            if (!response.ok) throw new Error("DNS query failed");
            return await response.json();
        } finally {
            window.clearTimeout(timeoutId);
        }
    }

    async function verifyEmailExists(showCheckingState) {
        const email = emailInput ? emailInput.value.trim().toLowerCase() : "";
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

        if (!email) {
            setFieldState(emailInput, emailFeedback, "Please enter your email address.", "error");
            return false;
        }

        if (!emailPattern.test(email)) {
            setFieldState(emailInput, emailFeedback, "Please enter a valid email address (e.g. name@gmail.com).", "error");
            return false;
        }

        const domain = email.split("@")[1];
        if (DOMAIN_TYPOS[domain]) {
            setFieldState(
                emailInput,
                emailFeedback,
                `Did you mean ${email.split("@")[0]}@${DOMAIN_TYPOS[domain]}?`,
                "error"
            );
            return false;
        }

        if (BLOCKED_DOMAINS.has(domain)) {
            setFieldState(
                emailInput,
                emailFeedback,
                "Please use your real email address instead of a placeholder or disposable domain.",
                "error"
            );
            return false;
        }

        if (domainCheckCache.has(domain)) {
            const cached = domainCheckCache.get(domain);
            setFieldState(emailInput, emailFeedback, cached.message, cached.valid ? "success" : "error");
            return cached.valid;
        }

        if (!navigator.onLine) {
            setFieldState(emailInput, emailFeedback, "Format looks valid (offline — domain check skipped).", "info");
            return true;
        }

        if (showCheckingState) {
            setFieldState(emailInput, emailFeedback, "Checking if email domain exists...", "info");
        }

        try {
            const mxData = await queryDns(domain, "MX");
            if (mxData.Status === 3) {
                const result = {
                    valid: false,
                    message: "This email domain does not exist. Please check your email address."
                };
                domainCheckCache.set(domain, result);
                setFieldState(emailInput, emailFeedback, result.message, "error");
                return false;
            }

            if (Array.isArray(mxData.Answer) && mxData.Answer.length > 0) {
                const result = { valid: true, message: "Valid email domain verified." };
                domainCheckCache.set(domain, result);
                setFieldState(emailInput, emailFeedback, result.message, "success");
                return true;
            }

            const aData = await queryDns(domain, "A");
            if (Array.isArray(aData.Answer) && aData.Answer.length > 0) {
                const result = { valid: true, message: "Email domain verified." };
                domainCheckCache.set(domain, result);
                setFieldState(emailInput, emailFeedback, result.message, "success");
                return true;
            }

            const result = {
                valid: false,
                message: "This email domain cannot receive emails. Please enter a working email address."
            };
            domainCheckCache.set(domain, result);
            setFieldState(emailInput, emailFeedback, result.message, "error");
            return false;
        } catch (error) {
            setFieldState(emailInput, emailFeedback, "Email format valid.", "success");
            return true;
        }
    }

    if (nameInput) {
        nameInput.addEventListener("blur", validateName);
        nameInput.addEventListener("input", () => {
            if (nameInput.value.trim().length >= 2 || nameInput.classList.contains("is-invalid")) {
                validateName();
            }
        });
    }
    if (subjectInput) {
        subjectInput.addEventListener("blur", validateSubject);
        subjectInput.addEventListener("input", () => {
            if (subjectInput.value.trim().length >= 2 || subjectInput.classList.contains("is-invalid")) {
                validateSubject();
            }
        });
    }
    if (messageInput) {
        messageInput.addEventListener("blur", validateMessage);
        messageInput.addEventListener("input", () => {
            if (messageInput.value.trim().length >= 5) {
                validateMessage();
            } else if (messageInput.classList.contains("is-invalid")) {
                validateMessage();
            }
        });
    }
    if (emailInput) {
        emailInput.addEventListener("blur", () => {
            if (emailInput.value.trim()) verifyEmailExists(true);
        });
        emailInput.addEventListener("input", () => {
            if (emailInput.classList.contains("is-invalid") || emailInput.classList.contains("is-valid")) {
                setFieldState(emailInput, emailFeedback, "", "");
            }
        });
    }

    function appendMailtoFallback(name, email, subject, message, prefixText) {
        if (!statusEl) return;
        const mailtoSubject = encodeURIComponent(subject || "Portfolio message");
        const mailtoBody = encodeURIComponent(`Name: ${name}\nFrom Email: ${email}\n\n${message}`);
        const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${mailtoSubject}&body=${mailtoBody}`;

        statusEl.className = "status-error";
        statusEl.textContent = `${prefixText} `;
        const link = document.createElement("a");
        link.href = mailtoHref;
        link.textContent = "Send via your email app instead";
        statusEl.appendChild(link);
    }

    contactForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const isNameValid = validateName();
        const isSubjectValid = validateSubject();
        const isMessageValid = validateMessage();
        const isEmailValid = await verifyEmailExists(true);

        if (!isNameValid || !isEmailValid || !isSubjectValid || !isMessageValid) {
            setStatus("Please fix the highlighted fields before sending.", "error");
            return;
        }

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const subject = subjectInput.value.trim();
        const message = messageInput.value.trim();

        if (window.location.protocol === "file:") {
            appendMailtoFallback(
                name,
                email,
                subject,
                message,
                "Direct email delivery requires running the site on a web server (http/https)."
            );
            return;
        }

        if (!navigator.onLine) {
            appendMailtoFallback(name, email, subject, message, "You appear to be offline.");
            return;
        }

        const originalButtonHtml = submitBtn ? submitBtn.innerHTML : "";
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Sending...';
        }
        setStatus("Sending your message...", "info");

        try {
            const controller = new AbortController();
            const timeoutId = window.setTimeout(() => controller.abort(), 35000);
            const slowNoticeId = window.setTimeout(() => {
                setStatus("Still sending — waiting for the mail server to confirm delivery...", "info");
            }, 7000);

            let response;
            try {
                response = await fetch(`https://formsubmit.co/ajax/${FORMSUBMIT_TARGET}`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        subject,
                        message,
                        _subject: `Portfolio Contact from ${name}: ${subject}`,
                        _template: "table",
                        _captcha: "false"
                    }),
                    signal: controller.signal
                });
            } finally {
                window.clearTimeout(timeoutId);
                window.clearTimeout(slowNoticeId);
            }

            const data = await response.json().catch(() => ({}));
            if (!response.ok || data.success === "false" || data.success === false) {
                const serverMessage = data.message || `Mail service returned status ${response.status}.`;
                const serverError = new Error(serverMessage);
                serverError.isServerResponse = true;
                throw serverError;
            }

            setStatus(
                `Thank you, ${name}! Your message has been sent to Meaza Yosef with your email (${email}).`,
                "success"
            );
            contactForm.reset();
            [
                [nameInput, nameFeedback],
                [emailInput, emailFeedback],
                [subjectInput, subjectFeedback],
                [messageInput, messageFeedback]
            ].forEach(([input, fb]) => setFieldState(input, fb, "", ""));
        } catch (error) {
            console.error("Contact form submission error:", error);

            if (error && error.isServerResponse) {
                const lowerMsg = String(error.message || "").toLowerCase();
                if (lowerMsg.includes("activat")) {
                    appendMailtoFallback(
                        name,
                        email,
                        subject,
                        message,
                        `One-time activation needed: check ${CONTACT_EMAIL} (and Spam) for the FormSubmit "Activate Form" link, then try again.`
                    );
                } else {
                    appendMailtoFallback(name, email, subject, message, error.message);
                }
            } else if (error && error.name === "AbortError") {
                appendMailtoFallback(
                    name,
                    email,
                    subject,
                    message,
                    "The mail service took too long to respond (check your inbox in case it already delivered)."
                );
            } else {
                appendMailtoFallback(
                    name,
                    email,
                    subject,
                    message,
                    "Network or browser privacy settings blocked the connection to the mail service (formsubmit.co)."
                );
            }
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalButtonHtml;
            }
        }
    });
})();

/* 9. Background moving particles */
if (!reducedMotion) {
    const canvas = document.getElementById("moving-particles");
    const context = canvas && canvas.getContext("2d");

    if (canvas && context) {
        let particles = [];
        let animationId;
        let isAnimating = false;

        function createParticle() {
            return {
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 2 + 1,
                speedX: (Math.random() - 0.5) * 0.4,
                speedY: (Math.random() - 0.5) * 0.4,
                opacity: Math.random() * 0.4 + 0.1
            };
        }

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            const particleCount = Math.min(60, Math.max(12, Math.floor(window.innerWidth / 20)));
            particles = Array.from({ length: particleCount }, createParticle);
        }

        function drawParticles() {
            if (document.hidden) {
                isAnimating = false;
                return;
            }

            context.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach((particle, index) => {
                particle.x += particle.speedX;
                particle.y += particle.speedY;

                if (particle.x < 0 || particle.x > canvas.width) particle.speedX *= -1;
                if (particle.y < 0 || particle.y > canvas.height) particle.speedY *= -1;

                context.beginPath();
                context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                context.fillStyle = `rgba(20, 145, 155, ${particle.opacity})`;
                context.fill();

                for (let nextIndex = index + 1; nextIndex < particles.length; nextIndex += 1) {
                    const nextParticle = particles[nextIndex];
                    const distance = Math.hypot(particle.x - nextParticle.x, particle.y - nextParticle.y);

                    if (distance < 150) {
                        context.beginPath();
                        context.moveTo(particle.x, particle.y);
                        context.lineTo(nextParticle.x, nextParticle.y);
                        context.strokeStyle = `rgba(13, 115, 119, ${0.08 * (1 - distance / 150)})`;
                        context.lineWidth = 0.5;
                        context.stroke();
                    }
                }
            });

            animationId = window.requestAnimationFrame(drawParticles);
        }

        function startAnimation() {
            if (isAnimating || document.hidden) return;
            isAnimating = true;
            animationId = window.requestAnimationFrame(drawParticles);
        }

        resizeCanvas();
        window.addEventListener("resize", resizeCanvas, { passive: true });
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) {
                window.cancelAnimationFrame(animationId);
                isAnimating = false;
            } else {
                startAnimation();
            }
        });
        startAnimation();
    }
}
