export class Browser {
    constructor() {
        this.element = document.createElement('div');
        this.element.className = 'browser-app';
        this.tabs = [];
        this.activeTabIndex = -1;
        this.homeUrl = 'https://www.google.com/webhp?igu=1';

        this.render();
        this.addTab();
    }

    render() {
        this.element.innerHTML = `
            <div class="browser-tabs-bar">
                <div class="tabs-list"></div>
                <button class="new-tab-btn">+</button>
            </div>
            <div class="browser-toolbar">
                <button class="nav-btn back">←</button>
                <button class="nav-btn forward">→</button>
                <button class="nav-btn refresh">↻</button>
                <input type="text" class="url-bar" placeholder="Enter URL...">
                <button class="nav-btn go">Go</button>
            </div>
            <div class="browser-content">
                <!-- Iframes will be here -->
            </div>
        `;

        this.setupEventListeners();
    }

    addTab(url = this.homeUrl) {
        const tab = {
            id: Date.now(),
            url: url,
            title: 'New Tab'
        };
        this.tabs.push(tab);

        // Create iframe for tab
        const iframe = document.createElement('iframe');
        iframe.src = url;
        iframe.frameBorder = '0';
        iframe.style.display = 'none';
        this.element.querySelector('.browser-content').appendChild(iframe);
        tab.iframe = iframe;

        this.setActiveTab(this.tabs.length - 1);
        this.renderTabs();
    }

    closeTab(index, e) {
        e.stopPropagation();
        const tab = this.tabs[index];
        tab.iframe.remove();
        this.tabs.splice(index, 1);

        if (this.tabs.length === 0) {
            this.addTab();
        } else {
            if (index === this.activeTabIndex) {
                this.setActiveTab(Math.max(0, index - 1));
            } else if (index < this.activeTabIndex) {
                this.activeTabIndex--;
            }
            this.renderTabs();
        }
    }

    setActiveTab(index) {
        if (this.activeTabIndex !== -1 && this.tabs[this.activeTabIndex]) {
            this.tabs[this.activeTabIndex].iframe.style.display = 'none';
        }
        this.activeTabIndex = index;
        const tab = this.tabs[index];
        tab.iframe.style.display = 'block';

        this.element.querySelector('.url-bar').value = tab.url;
        this.renderTabs();
    }

    renderTabs() {
        const list = this.element.querySelector('.tabs-list');
        list.innerHTML = '';

        this.tabs.forEach((tab, index) => {
            const tabEl = document.createElement('div');
            tabEl.className = `browser-tab ${index === this.activeTabIndex ? 'active' : ''}`;
            tabEl.innerHTML = `
                <span class="tab-title">Tab ${index + 1}</span>
                <span class="tab-close">×</span>
            `;

            tabEl.addEventListener('click', () => this.setActiveTab(index));
            tabEl.querySelector('.tab-close').addEventListener('click', (e) => this.closeTab(index, e));

            list.appendChild(tabEl);
        });
    }

    setupEventListeners() {
        const urlBar = this.element.querySelector('.url-bar');
        const goBtn = this.element.querySelector('.go');
        const newTabBtn = this.element.querySelector('.new-tab-btn');

        newTabBtn.addEventListener('click', () => this.addTab());

        const navigate = (url) => {
            if (!url.startsWith('http')) url = 'https://' + url;
            const tab = this.tabs[this.activeTabIndex];
            tab.url = url;
            tab.iframe.src = url;
            urlBar.value = url;
        };

        goBtn.addEventListener('click', () => navigate(urlBar.value));
        urlBar.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') navigate(urlBar.value);
        });

        this.element.querySelector('.refresh').addEventListener('click', () => {
            const tab = this.tabs[this.activeTabIndex];
            tab.iframe.src = tab.iframe.src;
        });
    }
}
