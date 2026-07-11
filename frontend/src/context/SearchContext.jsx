import { createContext, useContext, useState } from 'react';

const SearchContext = createContext(null);

export function SearchProvider({ children }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [listings, setListings] = useState([]);

  return (
    <SearchContext.Provider value={{ searchTerm, setSearchTerm, listings, setListings }}>
      {children}
    </SearchContext.Provider>
  );
}

export function useSearch() {
  return useContext(SearchContext);
}