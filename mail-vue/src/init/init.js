import {useUserStore} from "@/store/user.js";
import {useSettingStore} from "@/store/setting.js";
import {useAccountStore} from "@/store/account.js";
import {loginUserInfo} from "@/request/my.js";
import {permsToRouter} from "@/perm/perm.js";
import router from "@/router";
import {websiteConfig} from "@/request/setting.js";
import i18n from "@/i18n/index.js";

export async function init() {
    document.title = '\u200B'

    const settingStore = useSettingStore();
    const userStore = useUserStore();
    const accountStore = useAccountStore();

    const token = localStorage.getItem('token');
    const browserLang = (navigator.language || 'en').toLowerCase()
    const isHantBrowser = /^zh-(tw|hk|mo|hant)/.test(browserLang)
    if (!['zh', 'zh-TW', 'en'].includes(settingStore.lang)) {
        settingStore.lang = isHantBrowser
            ? 'zh-TW'
            : browserLang.startsWith('zh') ? 'zh' : 'en'
    } else if (settingStore.lang === 'zh' && isHantBrowser && !localStorage.getItem('zhTwMigrated')) {
        // Older versions stored every Chinese browser as 'zh' (Simplified).
        // Upgrade those Traditional-Chinese browsers once; an explicit
        // language choice afterwards is left alone.
        settingStore.lang = 'zh-TW'
        localStorage.setItem('zhTwMigrated', '1')
    }

    i18n.global.locale.value = settingStore.lang

    let setting = null;

    if (token) {
        const userPromise = loginUserInfo().catch(e => {
            console.error(e);
            return null;
        });

        const [s, user] = await Promise.all([websiteConfig(), userPromise]);
        setting = s;
        settingStore.settings = setting;
        settingStore.domainList = setting.domainList;
        document.title = setting.title;

        if (user) {
            accountStore.currentAccountId = user.account.accountId;
            accountStore.currentAccount = user.account;
            userStore.user = user;

            const routers = permsToRouter(user.permKeys);
            routers.forEach(routerData => {
                router.addRoute('layout', routerData);
            });
        }

    } else {
        setting = await websiteConfig();
        settingStore.settings = setting;
        settingStore.domainList = setting.domainList;
        document.title = setting.title;
    }
}
