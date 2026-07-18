type SpinnerSize = 'sm' | 'md' | 'lg' | 'xl';

const Spinner = ({ size = 'md' }: { size?: SpinnerSize }) => {
  const sizeClasses: Record<SpinnerSize, string> = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
    xl: 'w-16 h-16 border-4'
  };

  return (
    <div className="flex items-center justify-center">
      <div className={`${sizeClasses[size]} border-gray-200 border-t-blue-500 rounded-full animate-spin`}></div>
    </div>
  );
};
export default Spinner
// Usage
// <Spinner size="lg" />