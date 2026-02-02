import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const faqs = [
  {
    question: 'Qual o prazo de entrega?',
    answer: 'Para pedidos realizados até às 14h, entregamos no mesmo dia na região do bairro. Para outras localidades, o prazo pode variar de 1 a 2 dias úteis.'
  },
  {
    question: 'Posso personalizar meu arranjo?',
    answer: 'Sim! Trabalhamos com arranjos personalizados. Entre em contato pelo WhatsApp para discutir suas preferências de cores, flores e tamanho.'
  },
  {
    question: 'Quais formas de pagamento são aceitas?',
    answer: 'Aceitamos PIX, cartões de crédito e débito, e transferência bancária. O pagamento pode ser feito no ato da entrega ou antecipadamente.'
  },
  {
    question: 'As flores são frescas?',
    answer: 'Sim! Trabalhamos apenas com flores frescas, recebidas diretamente de produtores. Garantimos a qualidade e durabilidade de todos os nossos arranjos.'
  },
  {
    question: 'Vocês entregam em qual região?',
    answer: 'Realizamos entregas em toda a cidade e região metropolitana. Para localidades mais distantes, entre em contato para verificar disponibilidade e valor do frete.'
  },
  {
    question: 'Como cuidar das flores para durarem mais?',
    answer: 'Mantenha as flores em local fresco, longe do sol direto. Troque a água do vaso a cada 2 dias e corte as hastes em diagonal. Evite colocar perto de frutas maduras.'
  }
];

const FAQ = () => {
  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <h2 className="section-title">Perguntas Frequentes</h2>
        <p className="section-subtitle">
          Tire suas dúvidas sobre nossos produtos e serviços
        </p>

        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem 
                key={index} 
                value={`item-${index}`}
                className="bg-card rounded-xl border border-border px-6 overflow-hidden"
              >
                <AccordionTrigger className="text-left font-medium hover:text-primary hover:no-underline py-5">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-5">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
