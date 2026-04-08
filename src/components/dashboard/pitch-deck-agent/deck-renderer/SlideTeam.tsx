/**
 * SlideTeam - Team members grid slide
 * Used for Team & Close slide
 */

import { motion } from 'framer-motion';
import { User, Linkedin, Mail, ExternalLink } from 'lucide-react';

interface TeamMember {
  name: string;
  role: string;
  bio?: string;
  linkedin?: string;
  image?: string;
}

interface SlideTeamProps {
  title: string;
  members: TeamMember[];
  bullets?: string[];
  cta?: {
    label: string;
    email?: string;
    website?: string;
  };
}

export function SlideTeam({ title, members, bullets, cta }: SlideTeamProps) {
  const displayMembers = members.slice(0, 4);
  
  return (
    <div className="w-full h-full flex flex-col p-12 bg-background">
      <motion.h2
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl md:text-4xl font-bold text-foreground mb-8"
      >
        {title}
      </motion.h2>
      
      {/* Team Grid */}
      <div className="flex-1 flex flex-col justify-center">
        {displayMembers.length > 0 ? (
          <div className={`grid gap-6 ${
            displayMembers.length === 1 ? 'grid-cols-1 max-w-md' :
            displayMembers.length === 2 ? 'grid-cols-2 max-w-2xl' :
            displayMembers.length === 3 ? 'grid-cols-3' :
            'grid-cols-2 md:grid-cols-4'
          }`}>
            {displayMembers.map((member, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 * index }}
                className="flex flex-col items-center text-center p-6 bg-muted/30 rounded-2xl border border-border/50"
              >
                {/* Avatar */}
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mb-4 overflow-hidden">
                  {member.image ? (
                    <img src={member.image} alt={member.name} className="w-full h-full object-cover" />
                  ) : (
                    <User className="h-10 w-10 text-primary/60" />
                  )}
                </div>
                
                <h4 className="font-semibold text-foreground">{member.name}</h4>
                <p className="text-sm text-muted-foreground">{member.role}</p>
                
                {member.bio && (
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{member.bio}</p>
                )}
                
                {member.linkedin && (
                  <Linkedin className="h-4 w-4 text-muted-foreground mt-3 hover:text-primary cursor-pointer" />
                )}
              </motion.div>
            ))}
          </div>
        ) : bullets && bullets.length > 0 ? (
          /* Fallback to bullets if no parsed members */
          <div className="space-y-4 max-w-2xl">
            {bullets.map((bullet, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * index }}
                className="flex items-start gap-3"
              >
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-3 w-3 text-primary" />
                </div>
                <p className="text-lg text-foreground/90">{bullet}</p>
              </motion.div>
            ))}
          </div>
        ) : null}
        
        {/* CTA */}
        {cta && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-10 pt-6 border-t border-border/50"
          >
            <div className="flex items-center justify-center gap-6">
              <span className="text-lg font-semibold text-foreground">{cta.label}</span>
              {cta.email && (
                <div className="flex items-center gap-2 text-primary">
                  <Mail className="h-4 w-4" />
                  <span className="text-sm">{cta.email}</span>
                </div>
              )}
              {cta.website && (
                <div className="flex items-center gap-2 text-primary">
                  <ExternalLink className="h-4 w-4" />
                  <span className="text-sm">{cta.website}</span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
