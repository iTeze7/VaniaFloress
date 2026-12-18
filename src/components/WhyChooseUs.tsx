import { Heart, Truck, Award, Clock, TreePine } from 'lucide-react';

const reasons = [
  {
    icon: Heart,
    title: 'Feito com Amor',
    description: 'Cada arranjo é criado com carinho e atenção aos detalhes para transmitir seus sentimentos.'
  },
  {
    icon: Truck,
    title: 'Entrega Rápida',
    description: 'Entregamos no mesmo dia para pedidos feitos até às 16h na região do bairro.'
  },
  {
    icon: Award,
    title: 'Qualidade Premium',
    description: 'Trabalhamos apenas com flores frescas e de alta qualidade para garantir durabilidade.'
  },
  {
    icon: Clock,
    title: 'Atendimento Personalizado',
    description: 'Nossa equipe está pronta para ajudar você a escolher o presente perfeito.'
  }
];

const WhyChooseUs = () => {
  return (
    <section className="py-20 bg-accent/30">
      <div className="container mx-auto px-4">
        <p className="mb-3 flex items-center justify-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-christmas-green">
          <TreePine size={18} className="text-christmas-red" />
          Um Natal cheio de carinho
        </p>
        <h2 className="section-title">Por que nos escolher?</h2>
        <p className="section-subtitle">
          Há mais de 10 anos transformando momentos especiais em memórias inesquecíveis
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {reasons.map((reason, index) => (
            <div 
              key={index}
              className="bg-card rounded-2xl p-6 text-center transition-all duration-300 hover:-translate-y-2 hover:shadow-lg"
            >
              <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
                <reason.icon className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-serif font-semibold mb-2">{reason.title}</h3>
              <p className="text-muted-foreground">{reason.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
