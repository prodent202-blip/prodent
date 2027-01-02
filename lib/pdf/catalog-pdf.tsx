import { Document, Page, View, Text, Image, StyleSheet } from '@react-pdf/renderer'
import { siteConfig } from '@/lib/site-config'
import type { DescriptionBlock } from '@/lib/format-description'

/**
 * Brand colors translated from `app/globals.css` oklch tokens.
 * react-pdf does not support CSS variables.
 *
 * --primary: oklch(0.58 0.1 208) → medical teal-blue
 * --accent: oklch(0.42 0.1 250) → deep navy (logo wordmark)
 * --foreground: oklch(0.27 0.03 245)
 * --muted-foreground: oklch(0.52 0.025 240)
 * --background: oklch(0.985 0.005 225)
 * --border: oklch(0.9 0.012 225)
 */
const colors = {
  primary: '#008a99',
  accent: '#194f81',
  foreground: '#1a2834',
  muted: '#5c6b76',
  background: '#f7fbfd',
  border: '#d6e0e4',
  white: '#ffffff',
} as const

export type CatalogPdfProduct = {
  name: string
  description: DescriptionBlock[]
  imageSrc: string | null
}

export type CatalogPdfCategory = {
  name: string
  products: CatalogPdfProduct[]
}

export type CatalogPdfProps = {
  catalogName: string
  categoryName?: string
  generatedAt: string
  logoSrc: string | null
  categories: CatalogPdfCategory[]
}

const styles = StyleSheet.create({
  cover: {
    padding: 56,
    backgroundColor: colors.background,
    justifyContent: 'space-between',
  },
  coverTop: {
    gap: 20,
  },
  logo: {
    width: 180,
    height: 58,
    objectFit: 'contain',
  },
  legalName: {
    fontSize: 22,
    fontFamily: 'Helvetica-Bold',
    color: colors.accent,
  },
  tagline: {
    fontSize: 11,
    lineHeight: 1.5,
    color: colors.muted,
    maxWidth: 400,
  },
  coverRule: {
    height: 3,
    width: 72,
    backgroundColor: colors.primary,
    marginTop: 8,
  },
  exportTitle: {
    fontSize: 18,
    fontFamily: 'Helvetica-Bold',
    color: colors.foreground,
    marginTop: 28,
  },
  exportSubtitle: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 6,
  },
  generated: {
    fontSize: 10,
    color: colors.muted,
  },
  page: {
    paddingTop: 48,
    paddingBottom: 56,
    paddingHorizontal: 48,
    backgroundColor: colors.white,
  },
  header: {
    position: 'absolute',
    top: 18,
    left: 48,
    right: 48,
    fontSize: 8,
    color: colors.muted,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footer: {
    position: 'absolute',
    bottom: 22,
    left: 48,
    right: 48,
    fontSize: 8,
    color: colors.muted,
    textAlign: 'center',
  },
  categoryHeading: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: colors.accent,
    marginBottom: 12,
    marginTop: 8,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  productCard: {
    marginBottom: 18,
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  productImage: {
    width: '100%',
    height: 176,
    objectFit: 'cover',
  },
  productImagePlaceholder: {
    width: '100%',
    height: 176,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  productText: {
    marginTop: 10,
    gap: 4,
  },
  productName: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: colors.foreground,
  },
  productDesc: {
    fontSize: 9,
    lineHeight: 1.45,
    color: colors.muted,
  },
  descriptionHeading: {
    marginTop: 3,
    fontSize: 9,
    lineHeight: 1.4,
    fontFamily: 'Helvetica-Bold',
    color: colors.foreground,
  },
  descriptionList: {
    marginLeft: 8,
    gap: 3,
  },
  descriptionListItem: {
    fontSize: 9,
    lineHeight: 1.4,
    color: colors.muted,
  },
  empty: {
    fontSize: 10,
    color: colors.muted,
    marginBottom: 16,
  },
})

export function CatalogPdfDocument({
  catalogName,
  categoryName,
  generatedAt,
  logoSrc,
  categories,
}: CatalogPdfProps) {
  const scopeLabel = categoryName ? `${catalogName} — ${categoryName}` : catalogName

  return (
    <Document title={`Prodent — ${scopeLabel}`} author={siteConfig.legalName}>
      <Page size="A4" style={styles.cover}>
        <View style={styles.coverTop}>
          {logoSrc ? <Image src={logoSrc} style={styles.logo} /> : null}
          <Text style={styles.legalName}>{siteConfig.legalName}</Text>
          <Text style={styles.tagline}>{siteConfig.tagline}</Text>
          <View style={styles.coverRule} />
          <Text style={styles.exportTitle}>{scopeLabel}</Text>
          <Text style={styles.exportSubtitle}>
            {categoryName ? 'Category product list' : 'Full catalog'}
          </Text>
        </View>
        <Text style={styles.generated}>Generated {generatedAt}</Text>
      </Page>

      <Page size="A4" style={styles.page} wrap>
        <Text style={styles.header} fixed>
          {siteConfig.legalName}  ·  {scopeLabel}
        </Text>

        {categories.length === 0 ? (
          <Text style={styles.empty}>No categories or products to export.</Text>
        ) : (
          categories.map((category, categoryIndex) => (
            <View key={`${category.name}-${categoryIndex}`} wrap>
              <Text style={styles.categoryHeading}>{category.name}</Text>
              {category.products.length === 0 ? (
                <Text style={styles.empty}>No products in this category.</Text>
              ) : (
                category.products.map((product, productIndex) => (
                  <View
                    key={`${product.name}-${productIndex}`}
                    style={styles.productCard}
                    wrap={false}
                    minPresenceAhead={200}
                  >
                    {product.imageSrc ? (
                      <Image src={product.imageSrc} style={styles.productImage} />
                    ) : (
                      <View style={styles.productImagePlaceholder} />
                    )}
                    <View style={styles.productText}>
                      <Text style={styles.productName}>{product.name}</Text>
                      {product.description.map((block, blockIndex) => {
                        if (block.type === 'heading') {
                          return <Text key={`heading-${blockIndex}`} style={styles.descriptionHeading}>{block.text}</Text>
                        }
                        if (block.type === 'list') {
                          return (
                            <View key={`list-${blockIndex}`} style={styles.descriptionList}>
                              {block.items.map((item, itemIndex) => (
                                <Text key={`item-${itemIndex}`} style={styles.descriptionListItem}>• {item}</Text>
                              ))}
                            </View>
                          )
                        }
                        return <Text key={`paragraph-${blockIndex}`} style={styles.productDesc}>{block.text}</Text>
                      })}
                    </View>
                  </View>
                ))
              )}
            </View>
          ))
        )}

        <Text
          style={styles.footer}
          render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`}
          fixed
        />
      </Page>
    </Document>
  )
}
