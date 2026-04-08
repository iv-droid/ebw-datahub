import { motion } from 'framer-motion';
import blondeMember from '@/assets/members/blonde-member.jpg';

interface MemberAvatar {
  name: string;
  image: string;
  position: { top: string; left?: string; right?: string };
  size: number;
  delay: number;
}

// Real member photos from the experts database
const members: MemberAvatar[] = [
  {
    name: 'New Member',
    image: blondeMember,
    position: { top: '120px', left: '5%' },
    size: 56,
    delay: 0,
  },
  {
    name: 'Anna McCoy',
    image: '/experts/anna-mccoy.png',
    position: { top: '80px', left: '15%' },
    size: 48,
    delay: 0.3,
  },
  {
    name: 'Emra Smith',
    image: '/experts/emra-smith.png',
    position: { top: '160px', left: '22%' },
    size: 44,
    delay: 0.6,
  },
  {
    name: 'Lyn Graft',
    image: '/experts/lyn-graft.png',
    position: { top: '100px', right: '25%' },
    size: 52,
    delay: 0.9,
  },
  {
    name: 'Steve Felice',
    image: '/experts/steve-felice.png',
    position: { top: '140px', right: '18%' },
    size: 50,
    delay: 1.2,
  },
  {
    name: 'Phaedra Rogers',
    image: '/experts/phaedra-rogers.png',
    position: { top: '85px', right: '8%' },
    size: 46,
    delay: 1.5,
  },
  {
    name: 'Donna Walker',
    image: '/experts/donna-walker.png',
    position: { top: '170px', left: '8%' },
    size: 42,
    delay: 1.8,
  },
  {
    name: 'Precious Williams',
    image: '/experts/precious-williams.png',
    position: { top: '130px', left: '28%' },
    size: 48,
    delay: 2.1,
  },
];

const FloatingMemberAvatars = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
      {members.map((member, index) => (
        <motion.div
          key={member.name}
          className="absolute hidden md:block"
          style={{
            top: member.position.top,
            left: member.position.left,
            right: member.position.right,
          }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ 
            opacity: 1, 
            scale: 1,
            y: [0, -8, 0, 8, 0],
          }}
          transition={{
            opacity: { duration: 0.5, delay: member.delay },
            scale: { duration: 0.5, delay: member.delay },
            y: {
              duration: 4 + index * 0.5,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: member.delay,
            },
          }}
        >
          <div
            className="rounded-full border-2 border-white shadow-lg overflow-hidden bg-white"
            style={{
              width: member.size,
              height: member.size,
            }}
          >
            <img
              src={member.image}
              alt={member.name}
              className="w-full h-full object-cover"
              loading="eager"
            />
          </div>
          {/* Subtle glow effect */}
          <div 
            className="absolute inset-0 rounded-full opacity-30"
            style={{
              background: 'radial-gradient(circle, hsl(var(--primary) / 0.3) 0%, transparent 70%)',
              transform: 'scale(1.3)',
              zIndex: -1,
            }}
          />
        </motion.div>
      ))}
    </div>
  );
};

export default FloatingMemberAvatars;
