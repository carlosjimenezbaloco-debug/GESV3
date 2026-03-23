export default function AlertaSemaforizada({ estado = 'verde', texto = '' }) {
  const estilos = {
    rojo: 'bg-red-100 text-red-700 border-red-300',
    amarillo: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    verde: 'bg-green-100 text-green-700 border-green-300'
  };

  const iconos = {
    rojo: '🔴',
    amarillo: '🟡',
    verde: '🟢'
  };

  return (
    <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-sm font-medium ${estilos[estado]}`}>
      <span>{iconos[estado]}</span>
      <span className="capitalize">{texto}</span>
    </span>
  );
}
