'use client';
import { appHref } from '@/lib/app-path';
import {useLanguage} from './language-context';
export default function Footer(){const {t}=useLanguage();return <footer className="legal-footer"><p>FreshRoute MD · {t('Independent student project.')}</p><nav aria-label={t('More resources')}>{[['Data & methodology','/data-sources'],['Privacy','/privacy'],['Terms','/terms'],['Credits','/credits']].map(([name,url])=><a key={url} href={appHref(url)}>{t(name)}</a>)}</nav></footer>}
