import { AlertTriangle, Check, ClipboardCopy, Globe, Image } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { ShareModal, isShareDismissed } from '@/components/ShareModal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { PageHeader } from '@/pages/PageHeader'

interface MetaFormState {
  pageTitle: string
  description: string
  keywords: string
  canonicalUrl: string
  author: string
  robotsIndex: string
  robotsFollow: string
  ogImage: string
  ogType: string
  twitterCard: string
}

const DEFAULT_STATE: MetaFormState = {
  pageTitle: '',
  description: '',
  keywords: '',
  canonicalUrl: '',
  author: '',
  robotsIndex: 'index',
  robotsFollow: 'follow',
  ogImage: '',
  ogType: 'website',
  twitterCard: 'summary_large_image',
}

function buildMetaTags(form: MetaFormState): string {
  const lines: string[] = []
  lines.push('<!-- Primary Meta Tags -->')
  if (form.pageTitle) lines.push(`<title>${form.pageTitle}</title>`)
  if (form.description) lines.push(`<meta name="description" content="${form.description}" />`)
  if (form.keywords) lines.push(`<meta name="keywords" content="${form.keywords}" />`)
  if (form.author) lines.push(`<meta name="author" content="${form.author}" />`)
  lines.push(`<meta name="robots" content="${form.robotsIndex}, ${form.robotsFollow}" />`)
  if (form.canonicalUrl) lines.push(`<link rel="canonical" href="${form.canonicalUrl}" />`)

  lines.push('')
  lines.push('<!-- Open Graph / Facebook -->')
  lines.push(`<meta property="og:type" content="${form.ogType}" />`)
  if (form.pageTitle) lines.push(`<meta property="og:title" content="${form.pageTitle}" />`)
  if (form.description) lines.push(`<meta property="og:description" content="${form.description}" />`)
  if (form.canonicalUrl) lines.push(`<meta property="og:url" content="${form.canonicalUrl}" />`)
  if (form.ogImage) lines.push(`<meta property="og:image" content="${form.ogImage}" />`)

  lines.push('')
  lines.push('<!-- Twitter -->')
  lines.push(`<meta name="twitter:card" content="${form.twitterCard}" />`)
  if (form.pageTitle) lines.push(`<meta name="twitter:title" content="${form.pageTitle}" />`)
  if (form.description) lines.push(`<meta name="twitter:description" content="${form.description}" />`)
  if (form.ogImage) lines.push(`<meta name="twitter:image" content="${form.ogImage}" />`)

  return lines.join('\n')
}

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname
  } catch {
    return ''
  }
}

export function ToolPage() {
  const { t } = useTranslation()
  const [form, setForm] = useState<MetaFormState>(DEFAULT_STATE)
  const [copied, setCopied] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [hasEverCopied, setHasEverCopied] = useState(false)

  const update = useCallback(
    (field: keyof MetaFormState, value: string) => {
      setForm(prev => ({ ...prev, [field]: value }))
    },
    []
  )

  const generatedCode = buildMetaTags(form)

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(generatedCode)
      setCopied(true)
      toast.success(t('tool.copiedToClipboard'))
      setTimeout(() => setCopied(false), 2000)

      if (!hasEverCopied && !isShareDismissed()) {
        setHasEverCopied(true)
        setTimeout(() => setShareOpen(true), 600)
      }
    } catch {
      toast.error(t('tool.copyFailed'))
    }
  }, [generatedCode, t, hasEverCopied])

  const displayTitle = form.pageTitle || t('tool.noTitle')
  const displayDesc = form.description || t('tool.noDescription')
  const displayUrl = form.canonicalUrl
    ? extractDomain(form.canonicalUrl) || form.canonicalUrl
    : t('tool.noUrl')
  return (
    <div className="space-y-8">
      <PageHeader />

      <div className="mx-auto max-w-5xl space-y-8 px-4">
        {/* ====== FORM SECTION ====== */}
        <section className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="mb-6 font-semibold text-xl text-foreground">{t('tool.formSection')}</h2>

          <div className="grid gap-5 md:grid-cols-2">
            {/* Page Title */}
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="pageTitle">{t('tool.pageTitle')}</Label>
              <Input
                id="pageTitle"
                value={form.pageTitle}
                onChange={e => update('pageTitle', e.target.value)}
                placeholder={t('tool.pageTitlePlaceholder')}
              />
              <CharCount value={form.pageTitle} max={60} warnKey="tool.titleTooLong" />
            </div>

            {/* Description */}
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="description">{t('tool.description')}</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={e => update('description', e.target.value)}
                placeholder={t('tool.descriptionPlaceholder')}
                rows={3}
              />
              <CharCount value={form.description} max={160} warnKey="tool.descriptionTooLong" />
            </div>

            {/* Keywords */}
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="keywords">{t('tool.keywords')}</Label>
              <Input
                id="keywords"
                value={form.keywords}
                onChange={e => update('keywords', e.target.value)}
                placeholder={t('tool.keywordsPlaceholder')}
              />
            </div>

            {/* Canonical URL */}
            <div className="space-y-2">
              <Label htmlFor="canonicalUrl">{t('tool.canonicalUrl')}</Label>
              <Input
                id="canonicalUrl"
                value={form.canonicalUrl}
                onChange={e => update('canonicalUrl', e.target.value)}
                placeholder={t('tool.canonicalUrlPlaceholder')}
              />
            </div>

            {/* Author */}
            <div className="space-y-2">
              <Label htmlFor="author">{t('tool.author')}</Label>
              <Input
                id="author"
                value={form.author}
                onChange={e => update('author', e.target.value)}
                placeholder={t('tool.authorPlaceholder')}
              />
            </div>

            {/* Robots Index */}
            <div className="space-y-2">
              <Label>{t('tool.indexing')}</Label>
              <Select value={form.robotsIndex} onValueChange={v => update('robotsIndex', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="index">{t('tool.index')}</SelectItem>
                  <SelectItem value="noindex">{t('tool.noindex')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Robots Follow */}
            <div className="space-y-2">
              <Label>{t('tool.following')}</Label>
              <Select value={form.robotsFollow} onValueChange={v => update('robotsFollow', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="follow">{t('tool.follow')}</SelectItem>
                  <SelectItem value="nofollow">{t('tool.nofollow')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* OG Image */}
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="ogImage">{t('tool.ogImage')}</Label>
              <Input
                id="ogImage"
                value={form.ogImage}
                onChange={e => update('ogImage', e.target.value)}
                placeholder={t('tool.ogImagePlaceholder')}
              />
            </div>

            {/* OG Type */}
            <div className="space-y-2">
              <Label>{t('tool.ogType')}</Label>
              <Select value={form.ogType} onValueChange={v => update('ogType', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="website">{t('tool.website')}</SelectItem>
                  <SelectItem value="article">{t('tool.article')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Twitter Card */}
            <div className="space-y-2">
              <Label>{t('tool.twitterCard')}</Label>
              <Select value={form.twitterCard} onValueChange={v => update('twitterCard', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="summary">{t('tool.summary')}</SelectItem>
                  <SelectItem value="summary_large_image">{t('tool.summaryLargeImage')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>

        {/* ====== PREVIEWS ====== */}
        <section className="space-y-6">
          <h2 className="font-semibold text-xl text-foreground">{t('tool.previewSection')}</h2>

          {/* Google Preview */}
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <h3 className="mb-4 flex items-center gap-2 font-medium text-foreground">
              <Globe className="size-4" aria-hidden />
              {t('tool.googlePreview')}
            </h3>
            <div dir="ltr" className="max-w-xl space-y-1 font-sans">
              <p className="truncate text-sm text-green-700 dark:text-green-400">
                {displayUrl}
              </p>
              <p className="cursor-pointer truncate font-medium text-lg text-blue-700 hover:underline dark:text-blue-400">
                {displayTitle}
              </p>
              <p className="line-clamp-2 text-sm text-muted-foreground">
                {displayDesc}
              </p>
            </div>
          </div>

          {/* Facebook / OG Preview */}
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <h3 className="mb-4 flex items-center gap-2 font-medium text-foreground">
              <Image className="size-4" aria-hidden />
              {t('tool.facebookPreview')}
            </h3>
            <div dir="ltr" className="max-w-lg overflow-hidden rounded-lg border bg-gray-50 dark:bg-gray-900">
              {/* Image area */}
              <div className="flex h-52 items-center justify-center bg-gray-200 dark:bg-gray-800">
                {form.ogImage ? (
                  <img
                    src={form.ogImage}
                    alt="OG preview"
                    className="h-full w-full object-cover"
                    onError={e => {
                      ;(e.target as HTMLImageElement).style.display = 'none'
                    }}
                  />
                ) : (
                  <Image className="size-12 text-gray-400" aria-hidden />
                )}
              </div>
              <div className="space-y-1 p-3">
                <p className="text-xs uppercase text-muted-foreground tracking-wide">
                  {displayUrl}
                </p>
                <p className="truncate font-semibold text-foreground">
                  {displayTitle}
                </p>
                <p className="line-clamp-2 text-sm text-muted-foreground">
                  {displayDesc}
                </p>
              </div>
            </div>
          </div>

          {/* Twitter Preview */}
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <h3 className="mb-4 flex items-center gap-2 font-medium text-foreground">
              <Globe className="size-4" aria-hidden />
              {t('tool.twitterPreview')}
            </h3>
            <div dir="ltr" className="max-w-lg overflow-hidden rounded-2xl border bg-gray-50 dark:bg-gray-900">
              {form.twitterCard === 'summary_large_image' && (
                <div className="flex h-52 items-center justify-center bg-gray-200 dark:bg-gray-800">
                  {form.ogImage ? (
                    <img
                      src={form.ogImage}
                      alt="Twitter preview"
                      className="h-full w-full object-cover"
                      onError={e => {
                        ;(e.target as HTMLImageElement).style.display = 'none'
                      }}
                    />
                  ) : (
                    <Image className="size-12 text-gray-400" aria-hidden />
                  )}
                </div>
              )}
              <div className="flex gap-3 p-3">
                {form.twitterCard === 'summary' && (
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-gray-200 dark:bg-gray-800">
                    {form.ogImage ? (
                      <img
                        src={form.ogImage}
                        alt="Twitter preview"
                        className="h-full w-full rounded-lg object-cover"
                        onError={e => {
                          ;(e.target as HTMLImageElement).style.display = 'none'
                        }}
                      />
                    ) : (
                      <Image className="size-6 text-gray-400" aria-hidden />
                    )}
                  </div>
                )}
                <div className="min-w-0 space-y-0.5">
                  <p className="truncate font-semibold text-foreground text-sm">
                    {displayTitle}
                  </p>
                  <p className="line-clamp-2 text-muted-foreground text-xs">
                    {displayDesc}
                  </p>
                  <p className="truncate text-muted-foreground text-xs">
                    {displayUrl}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ====== GENERATED CODE ====== */}
        <section className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-xl text-foreground">{t('tool.generatedCode')}</h2>
            <Button
              variant={copied ? 'default' : 'outline'}
              size="sm"
              onClick={handleCopy}
              className="gap-2"
            >
              {copied ? (
                <>
                  <Check className="size-4" aria-hidden />
                  {t('tool.copied')}
                </>
              ) : (
                <>
                  <ClipboardCopy className="size-4" aria-hidden />
                  {t('tool.copy')}
                </>
              )}
            </Button>
          </div>
          <pre
            dir="ltr"
            className="overflow-x-auto rounded-lg bg-gray-950 p-4 font-mono text-sm text-gray-100"
          >
            <code>{generatedCode}</code>
          </pre>
        </section>
      </div>

      <ShareModal open={shareOpen} onOpenChange={setShareOpen} showDismissOption />
    </div>
  )
}

function CharCount({
  value,
  max,
  warnKey,
}: { value: string; max: number; warnKey: string }) {
  const { t } = useTranslation()
  const len = value.length
  const over = len > max

  if (len === 0) return null

  return (
    <div className={`flex items-center gap-1.5 text-xs ${over ? 'text-amber-600 dark:text-amber-400' : 'text-muted-foreground'}`}>
      {over && <AlertTriangle className="size-3.5" aria-hidden />}
      <span>
        {len} {t('tool.characters')}
        {over && ` - ${t(warnKey)}`}
      </span>
    </div>
  )
}
