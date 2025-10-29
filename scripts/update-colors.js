#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🎨 Actualizando colores a MODERNA DALLAS (#9c0720)...\n');

// Mapeo de colores a actualizar
const colorMappings = [
  // Colores azules a brand
  { from: 'text-blue-600', to: 'text-brand-800' },
  { from: 'text-blue-700', to: 'text-brand-800' },
  { from: 'text-blue-800', to: 'text-brand-800' },
  { from: 'text-blue-900', to: 'text-brand-900' },
  { from: 'text-blue-500', to: 'text-brand-800' },
  
  { from: 'bg-blue-600', to: 'bg-brand-800' },
  { from: 'bg-blue-700', to: 'bg-brand-900' },
  { from: 'bg-blue-800', to: 'bg-brand-800' },
  { from: 'bg-blue-900', to: 'bg-brand-900' },
  { from: 'bg-blue-500', to: 'bg-brand-800' },
  { from: 'bg-blue-50', to: 'bg-brand-50' },
  { from: 'bg-blue-100', to: 'bg-brand-100' },
  { from: 'bg-blue-200', to: 'bg-brand-200' },
  
  { from: 'border-blue-300', to: 'border-brand-300' },
  { from: 'border-blue-500', to: 'border-brand-800' },
  { from: 'border-blue-600', to: 'border-brand-800' },
  { from: 'border-blue-200', to: 'border-brand-200' },
  
  { from: 'focus:ring-blue-500', to: 'focus:ring-brand-800' },
  { from: 'focus:border-blue-500', to: 'focus:border-brand-800' },
  
  { from: 'hover:bg-blue-700', to: 'hover:bg-brand-900' },
  { from: 'hover:bg-blue-200', to: 'hover:bg-brand-200' },
  { from: 'hover:text-blue-700', to: 'hover:text-brand-700' },
  { from: 'hover:text-blue-500', to: 'hover:text-brand-700' },
];

// Función para actualizar un archivo
function updateFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let updated = false;
    
    colorMappings.forEach(mapping => {
      const regex = new RegExp(mapping.from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
      if (content.includes(mapping.from)) {
        content = content.replace(regex, mapping.to);
        updated = true;
      }
    });
    
    if (updated) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`✅ Actualizado: ${filePath}`);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error(`❌ Error actualizando ${filePath}:`, error.message);
    return false;
  }
}

// Función para recorrer directorios
function walkDirectory(dir, extensions = ['.tsx', '.ts', '.jsx', '.js']) {
  const files = [];
  
  function walk(currentPath) {
    const items = fs.readdirSync(currentPath);
    
    for (const item of items) {
      const fullPath = path.join(currentPath, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        // Ignorar node_modules y otros directorios
        if (!['node_modules', '.git', 'dist', 'build'].includes(item)) {
          walk(fullPath);
        }
      } else if (stat.isFile()) {
        const ext = path.extname(fullPath);
        if (extensions.includes(ext)) {
          files.push(fullPath);
        }
      }
    }
  }
  
  walk(dir);
  return files;
}

// Directorios a actualizar
const directories = [
  path.join(__dirname, '../frontend/src'),
];

let totalUpdated = 0;

directories.forEach(dir => {
  console.log(`📁 Procesando directorio: ${dir}`);
  
  const files = walkDirectory(dir);
  console.log(`   Encontrados ${files.length} archivos`);
  
  files.forEach(file => {
    if (updateFile(file)) {
      totalUpdated++;
    }
  });
});

console.log(`\n🎉 Proceso completado!`);
console.log(`📊 Total de archivos actualizados: ${totalUpdated}`);
console.log(`🎨 Colores actualizados a MODERNA DALLAS (#9c0720)`);