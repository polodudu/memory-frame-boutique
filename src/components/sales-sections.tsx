import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { text, type Storefront } from "@/lib/storefront";

/** CMS-driven commercial sections + FAQ shown under the configurator. All copy comes from the database. */
export function SalesSections({ data }: { data: Storefront }) {
  if (!data.sections.length && !data.faq.length) return null;
  return <div className="site-container sales-sections">
    {data.sections.map(section => <section key={section.id} className="sales-section" aria-labelledby={`sec-${section.id}`}>
      <div>
        {section.eyebrow && <p className="eyebrow">{section.eyebrow}</p>}
        <h2 id={`sec-${section.id}`} className="sales-title">{section.title}</h2>
        {section.subtitle && <p className="sales-subtitle">{section.subtitle}</p>}
      </div>
      <div>
        {section.items.length > 0 && <ol className="sales-items">{section.items.map((item, i) => <li key={i} className="sales-item"><div><p className="sales-item-title">{item.title}</p>{item.text && <p className="sales-item-text">{item.text}</p>}</div></li>)}</ol>}
        {section.note && <p className="sales-note">{section.note}</p>}
      </div>
    </section>)}
    {data.faq.length > 0 && <section className="sales-section" aria-labelledby="sec-faq">
      <div><p className="eyebrow">{text(data.content, "faq_eyebrow")}</p><h2 id="sec-faq" className="sales-title">{text(data.content, "faq_title")}</h2></div>
      <Accordion type="single" collapsible className="border-t border-border">
        {data.faq.map(item => <AccordionItem key={item.id} value={item.id}><AccordionTrigger className="sales-faq-q">{item.question}</AccordionTrigger><AccordionContent className="sales-faq-a">{item.answer}</AccordionContent></AccordionItem>)}
      </Accordion>
    </section>}
  </div>;
}
