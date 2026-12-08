import cosmeticImg from '../assets/gallery/cosmetic.jpg';
import implantsImg from '../assets/gallery/implants.jpg';
import orthodonticsImg from '../assets/gallery/orthodontics.jpg';
import restorationImg from '../assets/gallery/restoration.jpg';
import veneersImg from '../assets/gallery/veneers.jpg';
import whiteningImg from '../assets/gallery/whitening.jpg';
import heroClinicImg from '../assets/hero-clinic.jpg';
import { ServiceCategory } from '../data/services';

const SLUG_IMAGE_MAP: Record<string, string> = {
  'cosmetic-dentistry': veneersImg,
  'teeth-whitening': whiteningImg,
  'dental-implants': implantsImg,
  'orthodontics': orthodonticsImg,
  'dental-prosthetics': cosmeticImg,
  'dental-fillings': restorationImg,
  'root-canal': restorationImg,
  'gum-treatment': heroClinicImg,
  'teeth-cleaning': whiteningImg,
};

const CATEGORY_FALLBACK: Record<ServiceCategory, string> = {
  cosmetic: veneersImg,
  therapeutic: restorationImg,
  preventive: whiteningImg,
  surgical: implantsImg,
};

export function getServiceDefaultHeroImage(slug: string, category?: ServiceCategory): string {
  return SLUG_IMAGE_MAP[slug] || (category ? CATEGORY_FALLBACK[category] : heroClinicImg);
}
