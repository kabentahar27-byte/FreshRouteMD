import React from 'react';
import { appHref } from '../lib/app-path';
export default function Link({href,children,...props}:any){return <a href={typeof href === 'string' && href.startsWith('/') && !href.startsWith('//') ? appHref(href) : href} {...props}>{children}</a>}
