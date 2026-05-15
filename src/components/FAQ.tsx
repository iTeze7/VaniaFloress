import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

export const faqs = [
  {
    question: 'Qual o prazo de entrega?',
    answer: 'Para entregas pedimos até 1h para confecção do buquê. Entregamos no mesmo dia na região do bairro.'
  },
  {
    question: 'Posso personalizar meu arranjo?',
    answer: 'Sim! Trabalhamos com arranjos personalizados. Entre em contato pelo WhatsApp para discutir suas preferências de cores, flores e tamanho.'
  },
  {
    question: 'Quais formas de pagamento são aceitas?',
    answer: 'Aceitamos PIX e cartões de crédito e débito. O pagamento deve ser feito antes da entrega.'
  },
  {
    question: 'As flores são frescas?',
    answer: 'Sim! Trabalhamos apenas com flores frescas, recebidas diretamente de produtores. Garantimos a qualidade e durabilidade de todos os nossos arranjos.'
  },
  {
    question: 'Vocês entregam em qual região?',
    answer: 'Realizamos entregas em toda a região e bairros próximos. Para localidades mais distantes, entre em contato para verificar disponibilidade e valor do frete.'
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
