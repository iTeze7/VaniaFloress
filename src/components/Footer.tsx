import { Instagram, Phone, MapPin, Laptop, Heart } from 'lucide-react';
import logoImage from '@/assets/logo.png';
import FloatingHearts from './FloatingHearts';

const Footer = () => {
  return (
    <footer id="contato" className="relative bg-accent/30 pt-16 pb-8 overflow-hidden">
      <FloatingHearts count={10} className="opacity-60" />
      <div className="container mx-auto px-4 relative z-10">
        <div className="flex items-center justify-center gap-2 mb-8 text-romantic">
          <Heart size={18} className="fill-current animate-heart-beat" />
          <span className="font-serif text-lg italic">Feito com amor para o seu amor</span>
          <Heart size={18} className="fill-current animate-heart-beat" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-12">
          {/* Brand */}
          <div>
            <img 
              src={logoImage} 
              alt="Vânia Flores - Flores e Cestas" 
              className="h-16 w-auto mb-4"
            />
            <p className="text-muted-foreground leading-relaxed">
              Transformamos momentos especiais em lembranças inesquecíveis. 
              Cada arranjo é feito com amor e dedicação.
            </p>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-serif text-lg font-semibold mb-4">Contato</h4>
            <div className="space-y-3">
              <a 
                href="https://wa.me/5511974778870" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors"
              >
                <Phone size={18} />
                (11) 97477-8870
              </a>
              <a 
                href="https://instagram.com/vaniaflorees1" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors"
              >
                <Instagram size={18} />
                @vaniaflorees1
              </a>
              <p className="flex items-start gap-3 text-muted-foreground">
                <MapPin size={18} className="mt-0.5 flex-shrink-0" />
                <span>Rua Benedito Valadares Ribeiro, 413 - Vila Nova Cumbica - Guarulhos - SP 07224-000</span>
              </p>
            </div>
          </div>

          {/* Hours */}
          <div>
            <h4 className="font-serif text-lg font-semibold mb-4">Horário de Funcionamento</h4>
            <div className="space-y-2 text-muted-foreground">
              <p>Segunda à Sexta: 9h às 18h</p>
              <p>Sábado: 9h às 14h</p>
              <p>Domingo: Fechado</p>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-foreground text-center md:text-left font-bold">
              © {new Date().getFullYear()} Vânia Flores. Todos os direitos reservados.
            </p>
            <a 
              href="https://iteze.vercel.app" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-foreground hover:text-primary transition-colors font-bold"
            >
              <Laptop size={14} />
              Site Desenvolvido por iTezeDev
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
