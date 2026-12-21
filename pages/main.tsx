import React from 'react';
import {createRoot} from 'react-dom/client';
import Home from '../app/page';
import {PlanProvider} from '../components/plan-context';
import {LanguageProvider} from '../components/language-context';
import {appHref, routePath} from '../lib/app-path';
import '../app/globals.css';
import Page0 from '../app/about/page';
import Page1 from '../app/directory/page';
import Page2 from '../app/privacy/page';
import Page3 from '../app/profile/page';
import Page4 from '../app/data-sources/page';
import Page5 from '../app/meals/page';
import Page6 from '../app/terms/page';
import Page7 from '../app/credits/page';
import Page8 from '../app/learn/page';
import Page9 from '../app/community/page';
import Page10 from '../app/budget/page';
import Page11 from '../app/find-food/page';
import Page12 from '../app/plan/page';
import Page13 from '../app/partner/page';
const routes:any={'/about':Page0,'/directory':Page1,'/privacy':Page2,'/profile':Page3,'/data-sources':Page4,'/meals':Page5,'/terms':Page6,'/credits':Page7,'/learn':Page8,'/community':Page9,'/budget':Page10,'/find-food':Page11,'/plan':Page12,'/partner':Page13};
const path=routePath(window.location.pathname);
const Page=routes[path]||Home;
createRoot(document.getElementById('root')!).render(<LanguageProvider><PlanProvider><Page/></PlanProvider></LanguageProvider>);
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(appHref('/sw.js')).catch(() => {
      // Installation is optional; browsing remains available if registration fails.
    });
  });
}
