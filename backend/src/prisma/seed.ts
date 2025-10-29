import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const beautyAreas = [
  {
    name: 'Tratamientos Capilares',
    description: 'Área especializada en tratamientos y cuidados del cabello, incluyendo hidratación, reparación y fortalecimiento capilar.'
  },
  {
    name: 'Maquillaje',
    description: 'Técnicas de maquillaje profesional para diferentes ocasiones, incluyendo maquillaje social, artístico y de caracterización.'
  },
  {
    name: 'Peinados',
    description: 'Creación de peinados profesionales para eventos especiales, bodas y ocasiones formales.'
  },
  {
    name: 'Manicura',
    description: 'Cuidado y embellecimiento de uñas de manos, incluyendo técnicas de nail art y aplicación de esmaltes.'
  },
  {
    name: 'Barbería',
    description: 'Técnicas especializadas en corte y arreglo de cabello masculino, incluyendo afeitado y cuidado de barba.'
  },
  {
    name: 'Corte Dama',
    description: 'Técnicas de corte de cabello femenino, incluyendo cortes clásicos, modernos y de tendencia.'
  },
  {
    name: 'Permanentes',
    description: 'Aplicación de tratamientos químicos para modificar la estructura del cabello, incluyendo permanentes y alisados.'
  },
  {
    name: 'Colorimetría',
    description: 'Técnicas de coloración capilar, incluyendo mechas, tintes, decoloraciones y corrección de color.'
  }
];

async function main() {
  console.log('🌱 Iniciando seed de la base de datos...');

  // Crear las 8 áreas de belleza predefinidas
  console.log('📚 Creando áreas de belleza...');
  
  for (const area of beautyAreas) {
    const existingArea = await prisma.beautyArea.findFirst({
      where: { name: area.name }
    });

    if (!existingArea) {
      await prisma.beautyArea.create({
        data: area
      });
      console.log(`✅ Área creada: ${area.name}`);
    } else {
      console.log(`⏭️  Área ya existe: ${area.name}`);
    }
  }

  console.log('🎉 Seed completado exitosamente!');
  
  // Mostrar resumen
  const totalAreas = await prisma.beautyArea.count();
  const totalUsers = await prisma.user.count();
  
  console.log('\n📊 Resumen de la base de datos:');
  console.log(`   - Áreas de belleza: ${totalAreas}`);
  console.log(`   - Usuarios: ${totalUsers}`);
}

main()
  .catch((e) => {
    console.error('❌ Error durante el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });