'use client';

import { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';

interface SearchAndFilterProps {
  onSearchChange: (query: string) => void;
  onFilterChange: (filter: { species?: string; status?: string }) => void;
  isLoading?: boolean;
}

export default function SearchAndFilter({ 
  onSearchChange, 
  onFilterChange, 
  isLoading = false 
}: SearchAndFilterProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecies, setSelectedSpecies] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Búsqueda en tiempo real
  useEffect(() => {
    const timer = setTimeout(() => {
      onSearchChange(searchQuery);
    }, 300); // 300ms de delay para evitar muchas peticiones

    return () => clearTimeout(timer);
  }, [searchQuery, onSearchChange]);

  // Filtro inmediato al cambiar
  useEffect(() => {
    onFilterChange({
      species: selectedSpecies || undefined,
      status: selectedStatus || undefined
    });
  }, [selectedSpecies, selectedStatus, onFilterChange]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleSpeciesChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedSpecies(e.target.value);
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedStatus(e.target.value);
  };

  const handleClearAll = () => {
    setSearchQuery('');
    setSelectedSpecies('');
    setSelectedStatus('');
  };

  const hasActiveFilters = searchQuery || selectedSpecies || selectedStatus;

  return (
    <div className="mb-8 max-w-4xl mx-auto">
      {/* Layout Desktop: horizontal */}
      <div className="hidden md:flex gap-4 items-center">
        {/* Buscador */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Buscar por nombre..."
            disabled={isLoading}
            className={`
              block w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg 
              focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 
              placeholder-gray-400 text-gray-900
              ${isLoading ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'}
              transition-colors duration-200
            `}
          />
        </div>

        {/* Filtro por Especie */}
        <select
          value={selectedSpecies}
          onChange={handleSpeciesChange}
          disabled={isLoading}
          className={`
            px-4 py-3 border border-gray-300 rounded-lg 
            focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 
            text-gray-900 min-w-[160px]
            ${isLoading ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'}
            transition-colors duration-200
          `}
        >
          <option value="">Todas las especies</option>
          <option value="Human">Humano</option>
          <option value="Alien">Alien</option>
          <option value="Robot">Robot</option>
          <option value="Cronenberg">Cronenberg</option>
          <option value="Animal">Animal</option>
          <option value="Mythological Creature">Mitológico</option>
        </select>

        {/* Filtro por Estado */}
        <select
          value={selectedStatus}
          onChange={handleStatusChange}
          disabled={isLoading}
          className={`
            px-4 py-3 border border-gray-300 rounded-lg 
            focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 
            text-gray-900 min-w-[140px]
            ${isLoading ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'}
            transition-colors duration-200
          `}
        >
          <option value="">Todos los estados</option>
          <option value="Alive">Vivo</option>
          <option value="Dead">Muerto</option>
          <option value="unknown">Desconocido</option>
        </select>

        {/* Botón Limpiar - Desktop */}
        {hasActiveFilters && (
          <button
            onClick={handleClearAll}
            disabled={isLoading}
            className={`
              flex items-center gap-2 px-4 py-3 border border-gray-300 rounded-lg 
              text-gray-600 hover:text-gray-800 hover:bg-gray-50
              ${isLoading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
              transition-colors duration-200
            `}
          >
            <X className="h-4 w-4" />
            <span className="whitespace-nowrap">Limpiar</span>
          </button>
        )}
      </div>

      {/* Layout Mobile: vertical */}
      <div className="md:hidden space-y-4">
        {/* Buscador - Mobile */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Buscar por nombre..."
            disabled={isLoading}
            className={`
              block w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg 
              focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 
              placeholder-gray-400 text-gray-900
              ${isLoading ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'}
              transition-colors duration-200
            `}
          />
        </div>

        {/* Filtro por Especie - Mobile */}
        <select
          value={selectedSpecies}
          onChange={handleSpeciesChange}
          disabled={isLoading}
          className={`
            w-full px-4 py-3 border border-gray-300 rounded-lg 
            focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 
            text-gray-900
            ${isLoading ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'}
            transition-colors duration-200
          `}
        >
          <option value="">Todas las especies</option>
          <option value="Human">Humano</option>
          <option value="Alien">Alien</option>
          <option value="Robot">Robot</option>
          <option value="Cronenberg">Cronenberg</option>
          <option value="Animal">Animal</option>
          <option value="Mythological Creature">Mitológico</option>
        </select>

        {/* Filtro por Estado - Mobile */}
        <select
          value={selectedStatus}
          onChange={handleStatusChange}
          disabled={isLoading}
          className={`
            w-full px-4 py-3 border border-gray-300 rounded-lg 
            focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 
            text-gray-900
            ${isLoading ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'}
            transition-colors duration-200
          `}
        >
          <option value="">Todos los estados</option>
          <option value="Alive">Vivo</option>
          <option value="Dead">Muerto</option>
          <option value="unknown">Desconocido</option>
        </select>

        {/* Botón Limpiar - Mobile (centrado) */}
        {hasActiveFilters && (
          <div className="flex justify-center pt-2">
            <button
              onClick={handleClearAll}
              disabled={isLoading}
              className={`
                flex items-center gap-2 px-6 py-3 border border-gray-300 rounded-lg 
                text-gray-600 hover:text-gray-800 hover:bg-gray-50
                ${isLoading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
                transition-colors duration-200
              `}
            >
              <X className="h-4 w-4" />
              <span>Limpiar filtros</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}