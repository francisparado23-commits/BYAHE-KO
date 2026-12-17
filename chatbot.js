(() => {
    const places = BulacanRoutes.places;
    let pendingOrigin = null;
    let pendingDestination = null;

    const widget = document.createElement('div');
    widget.className = 'chatbot-widget';

    const toggle = document.createElement('button');
    toggle.className = 'chatbot-toggle';
    toggle.type = 'button';
    toggle.setAttribute('aria-label', 'Open travel assistant chat');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = '💬';

    const panel = document.createElement('section');
    panel.className = 'chatbot-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Bulacan travel assistant');
    panel.hidden = true;

    const header = document.createElement('header');
    header.className = 'chatbot-header';
    const title = document.createElement('div');
    title.innerHTML = '<strong>BYAHE-KO ride assistant</strong><small>Town route suggestions · jeep signs unverified</small>';
    const close = document.createElement('button');
    close.className = 'chatbot-close';
    close.type = 'button';
    close.setAttribute('aria-label', 'Close chat');
    close.textContent = '×';
    header.append(title, close);

    const messages = document.createElement('div');
    messages.className = 'chatbot-messages';
    messages.setAttribute('aria-live', 'polite');

    const form = document.createElement('form');
    form.className = 'chatbot-form';
    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Where are you going? Ask about jeep routes...';
    input.setAttribute('aria-label', 'Message the travel assistant');
    input.required = true;
    const send = document.createElement('button');
    send.type = 'submit';
    send.setAttribute('aria-label', 'Send message');
    send.textContent = '➤';
    form.append(input, send);
    panel.append(header, messages, form);
    widget.append(panel, toggle);
    document.body.append(widget);

    function addMessage(text, sender, link, linkLabel) {
        const message = document.createElement('div');
        message.className = `chatbot-message ${sender}`;
        const content = document.createElement('p');
        content.textContent = text;
        message.append(content);
        if (link) {
            const anchor = document.createElement('a');
            anchor.href = link;
            anchor.textContent = linkLabel;
            message.append(anchor);
        }
        messages.append(message);
        messages.scrollTop = messages.scrollHeight;
    }

    function findPlaces(question) {
        return BulacanRoutes.findPlaces(question);
    }

    function handleRouteQuestion(question, writeMessage = addMessage) {
        const matches = findPlaces(question);
        let start;
        let destination;

        if (matches.length > 1) {
            start = matches[0].name;
            destination = matches[matches.length - 1].name;
            const fromIndex = question.toLowerCase().indexOf(' from ');
            if (fromIndex !== -1 && matches[0].index < fromIndex) {
                start = matches[matches.length - 1].name;
                destination = matches[0].name;
            }
            pendingOrigin = null;
            pendingDestination = null;
        } else if (matches.length === 1 && pendingDestination) {
            start = matches[0].name;
            destination = pendingDestination;
            pendingDestination = null;
        } else if (matches.length === 1 && pendingOrigin) {
            start = pendingOrigin;
            destination = matches[0].name;
            pendingOrigin = null;
        } else if (matches.length === 1 && /\b(from|starting at|starting in)\b/i.test(question)) {
            pendingOrigin = matches[0].name;
            writeMessage(`Got it: starting from ${pendingOrigin}. Which supported town are you going to?`, 'assistant');
            return;
        } else if (matches.length === 1) {
            pendingDestination = matches[0].name;
            writeMessage(`Which supported town are you starting from to go to ${pendingDestination}? Enter the start town, or use “Plaridel to ${pendingDestination}”.`, 'assistant');
            return;
        } else {
            writeMessage(`Enter two supported towns, such as “Plaridel to Baliuag”. Supported towns: ${places.join(', ')}.`, 'assistant');
            return;
        }

        writeMessage(BulacanRoutes.recommend(start, destination), 'assistant');
    }

    const routeRecommendationForm = document.getElementById('route-recommendation-form');
    const routeRecommendationInput = document.getElementById('route-recommendation-input');
    const routeChatMessages = document.getElementById('route-chat-messages');

    function addRouteChatMessage(text, sender) {
        const message = document.createElement('div');
        message.className = `route-chat-message ${sender}`;
        const content = document.createElement('p');
        content.textContent = text;
        message.append(content);
        routeChatMessages.append(message);
        routeChatMessages.scrollTop = routeChatMessages.scrollHeight;
    }

    addRouteChatMessage('Enter a start and destination, for example “Plaridel to Baliuag”. If you enter only a destination, I will ask for your starting town. No GPS is used.', 'assistant');
    routeRecommendationForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const question = routeRecommendationInput.value.trim();
        if (!question) return;
        addRouteChatMessage(question, 'user');
        routeRecommendationInput.value = '';

        handleRouteQuestion(question, addRouteChatMessage);
        routeRecommendationInput.focus();
    });

    function getReply(question) {
        const normalized = question.toLowerCase();
        const place = places.find((name) => normalized.includes(name.toLowerCase()));

        if (/\b(hi|hello|hey)\b/.test(normalized)) {
            return { text: 'Hello! I can help with routes, Bulacan destinations, and arrival alerts.' };
        }
        if (/\b(alert|notification|vibrat|reach|arriv)\w*/.test(normalized)) {
            return {
                text: 'Use Route Chat to enter your starting town and destination. The chat provides route guidance only and does not use maps or GPS.',
                link: 'maps.html',
                linkLabel: 'Open Route Chat'
            };
        }
        if (place) {
            return {
                text: `${place} is one of the supported Bulacan destinations. Open Route Chat and enter your starting town.`,
                link: `maps.html?place=${encodeURIComponent(place)}`,
                linkLabel: `Ask about ${place}`
            };
        }
        if (/\b(place|town|municipalit|destination|where to go)\w*/.test(normalized)) {
            return { text: `Supported towns: ${places.join(', ')}.` };
        }
        if (/\b(about|guide|what is this)\b/.test(normalized)) {
            return {
                text: 'This guide provides chat-based route suggestions between Bulacan towns. It does not use maps or GPS and is not a source of verified jeepney signboards.',
                link: 'about.html',
                linkLabel: 'Read about the guide'
            };
        }
        if (/\b(map|direction|route|travel|go)\w*/.test(normalized)) {
            return {
                text: 'Open Route Chat and enter both towns, for example “Plaridel to Baliuag”.',
                link: 'maps.html',
                linkLabel: 'Open Route Chat'
            };
        }
        return { text: 'I can help with routes, supported towns, and live trip tracking. Try asking “Directions to San Miguel” or “How does live trip tracking work?”' };
    }

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const question = input.value.trim();
        if (!question) return;
        addMessage(question, 'user');
        const asksForRoute = /\b(jeep|jeepney|ride|route|direction|travel|go|where am i|where.*(go|ride)|how.*(get|reach))\b/i.test(question);
        if (asksForRoute || findPlaces(question).length > 1 ||
            ((pendingOrigin || pendingDestination) && findPlaces(question).length)) {
            handleRouteQuestion(question);
            input.value = '';
            input.focus();
            return;
        }
        const reply = getReply(question);
        if (reply) addMessage(reply.text, 'assistant', reply.link, reply.linkLabel);
        input.value = '';
        input.focus();
    });

    function setOpen(open) {
        panel.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close travel assistant chat' : 'Open travel assistant chat');
        if (open) input.focus();
    }

    toggle.addEventListener('click', () => setOpen(panel.hidden));
    close.addEventListener('click', () => setOpen(false));
    addMessage('Tell me where you are going. I can use GPS to find the nearest supported town and show a map route. Jeepney routes and signboards are not verified here, so please confirm with a local driver or terminal.', 'assistant');
})();
