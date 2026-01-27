import { Instagram, Phone, MapPin, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer id="contato" className="bg-muted/50 pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-3xl">🌸</span>
              <h3 className="text-2xl font-serif font-bold text-primary">
                Vânia Flores
              </h3>
            </div>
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
                href="https://wa.me/5511999999999" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors"
              >
                <Phone size={18} />
                (11) 99999-9999
              </a>
              <a 
                href="https://instagram.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors"
              >
                <Instagram size={18} />
                @vaniaflores
              </a>
              <p className="flex items-center gap-3 text-muted-foreground">
                <MapPin size={18} />
                São Paulo, SP
              </p>
            </div>
          </div>

          {/* Hours */}
          <div>
            <h4 className="font-serif text-lg font-semibold mb-4">Horário de Funcionamento</h4>
            <div className="space-y-2 text-muted-foreground">
              <p>Segunda a Sexta: 8h às 19h</p>
              <p>Sábado: 8h às 17h</p>
              <p>Domingo: 8h às 13h</p>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground text-center md:text-left">
              © {new Date().getFullYear()} Vânia Flores. Todos os direitos reservados.
            </p>
            <p className="flex items-center gap-1 text-sm text-muted-foreground">
              Feito com <Heart size={14} className="text-primary fill-primary" /> para você
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
