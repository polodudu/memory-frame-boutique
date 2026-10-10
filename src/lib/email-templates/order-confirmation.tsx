import * as React from 'react'
import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

type Frame = { modelName?: string; size?: string; price?: string; personalizationUrl?: string }
interface Props {
  orderNumber?: string
  customerName?: string
  total?: string
  shippingAddress?: string
  frames?: Frame[]
}

const OrderConfirmationEmail = ({ orderNumber, customerName, total, shippingAddress, frames = [] }: Props) => (
  <Html lang="fr" dir="ltr">
    <Head />
    <Preview>Votre commande HEMORIA {orderNumber ?? ''} est confirmée.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={brand}>HEMORIA</Text>
        <Text style={muted}>Votre souvenir au bout des doigts</Text>
        <Heading style={h1}>Merci{customerName ? `, ${customerName}` : ''}.</Heading>
        <Text style={text}>Votre paiement a bien été reçu et votre commande est confirmée.</Text>
        <Section style={card}>
          <Text style={label}>Commande</Text>
          <Text style={value}>{orderNumber ?? '—'}</Text>
          <Text style={label}>Montant total</Text>
          <Text style={value}>{total ?? '—'}</Text>
        </Section>
        <Text style={text}>Chaque HEMORIA possède son propre espace de personnalisation : vous pouvez dès maintenant y ajouter photo, message et souvenirs.</Text>
        {frames.map((f, i) => (
          <Section key={i} style={frameCard}>
            <Text style={frameTitle}>HEMORIA — {f.modelName ?? 'Modèle'}</Text>
            <Text style={muted}>{f.size ? `${f.size} · ` : ''}{f.price ?? ''}</Text>
            {f.personalizationUrl ? <Button href={f.personalizationUrl} style={button}>Personnaliser mon souvenir</Button> : null}
          </Section>
        ))}
        <Hr style={hr} />
        <Text style={label}>Adresse de livraison</Text>
        <Text style={text}>{shippingAddress ?? '—'}</Text>
        <Text style={text}>Livraison en 3 à 5 jours ouvrés.</Text>
        <Text style={muted}>À très bientôt,<br />L’équipe HEMORIA</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: OrderConfirmationEmail,
  subject: (d: Record<string, any>) => `Votre commande HEMORIA est confirmée — ${d['orderNumber'] ?? ''}`.trim(),
  displayName: 'Confirmation de commande',
  previewData: {
    orderNumber: 'MF-1001', customerName: 'Camille', total: '178,00 €',
    shippingAddress: '12 rue des Lilas, 75011 Paris, France',
    frames: [
      { modelName: 'Chêne naturel', size: '30 × 30 cm', price: '89,00 €', personalizationUrl: 'https://example.com/a' },
      { modelName: 'Noyer', price: '89,00 €', personalizationUrl: 'https://example.com/b' },
    ],
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Georgia, "Times New Roman", serif', color: '#242424' }
const container = { maxWidth: '560px', margin: '0 auto', padding: '32px 24px' }
const brand = { fontSize: '13px', letterSpacing: '0.3em', color: '#8b7856', margin: '0 0 24px' }
const h1 = { fontSize: '26px', fontWeight: 400, margin: '0 0 12px' }
const text = { fontSize: '15px', lineHeight: '24px', fontFamily: 'Arial, sans-serif', margin: '0 0 16px' }
const muted = { ...text, color: '#7a716a', fontSize: '14px' }
const card = { backgroundColor: '#faf8f2', borderRadius: '10px', padding: '16px 20px', margin: '8px 0 20px' }
const label = { fontSize: '12px', textTransform: 'uppercase' as const, letterSpacing: '0.08em', color: '#8b7856', fontFamily: 'Arial, sans-serif', margin: '0 0 4px' }
const value = { fontSize: '17px', fontFamily: 'Arial, sans-serif', margin: '0 0 12px' }
const frameCard = { border: '1px solid #e6dccd', borderRadius: '10px', padding: '16px 20px', margin: '0 0 12px' }
const frameTitle = { fontSize: '16px', fontFamily: 'Arial, sans-serif', fontWeight: 600, margin: '0 0 2px' }
const button = { backgroundColor: '#242424', color: '#fbf7f0', borderRadius: '999px', padding: '12px 22px', fontSize: '14px', fontFamily: 'Arial, sans-serif', textDecoration: 'none' }
const hr = { borderColor: '#e4ddce', margin: '24px 0' }
