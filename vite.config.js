import react from '@vitejs/plugin-react';
export default { root: 'client', plugins: [react()], build: { outDir: '../dist', emptyOutDir: true } };
