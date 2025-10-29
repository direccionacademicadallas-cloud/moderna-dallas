#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔧 Mejorando visibilidad de botones...\n');

// Patrones de botones que necesitan mejor visibilidad
const buttonFixes = [
  // Botones de búsqueda y filtros - cambiar a outline style con colores brand
  {
    from: /className="([^"]*?)border border-gray-300([^"]*?)text-gray-700 bg-white([^"]*?)"/g,
    to: 'className="$1border border-brand-800$2text-brand-800 bg-white$3"',
    description: 'Botones de búsqueda/filtros con mejor contraste'
  },
  
  // Mejorar hover states
  {
    from: /hover:bg-gray-50/g,
    to: 'hover:bg-brand-50',
    description: 'Hover states con colores brand'
  }
];

// Función para actualizar un archivo
function updateFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let updated = false;
    
    buttonFixes.forEach(fix => {
      if (fix.from.test && fix.from.test(content)) {
        content = content.replace(fix.from, fix.to);
        updated = true;
        console.log(`  ✅ ${fix.description}`);
      } else if (typeof fix.from === 'string' && content.includes(fix.from)) {
        content = content.replace(new RegExp(fix.from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), fix.to);
        updated = true;
        console.log(`  ✅ ${fix.description}`);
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
function walkDirectory(dir, extensions = ['.tsx', '.ts']) {
  const files = [];
  
  function walk(currentPath) {
    const items = fs.readdirSync(currentPath);
    
    for (const item of items) {
      const fullPath = path.join(currentPath, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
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
console.log(`🔧 Visibilidad de botones mejorada`);