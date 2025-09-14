const BACKEND_API_BASE = 'http://localhost:5002/api/trefle';

class PlantService {
  constructor() {
    this.baseURL = BACKEND_API_BASE;
  }

  async makeRequest(endpoint, params = {}) {
    try {
      const url = new URL(`${this.baseURL}${endpoint}`);
      
      // Add parameters
      Object.keys(params).forEach(key => {
        if (params[key] !== undefined && params[key] !== null) {
          url.searchParams.append(key, params[key]);
        }
      });

      const response = await fetch(url.toString());
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Get plants with pagination
  async getPlants(page = 1, pageSize = 9) {
    try {
      const data = await this.makeRequest('/plants', {
        page,
        page_size: pageSize
      });
      return {
        plants: (data.data || []).map(plant => this.formatPlantForDisplay(plant)),
        pagination: {
          currentPage: page,
          totalPages: Math.ceil((data.meta?.total || 0) / pageSize),
          totalItems: data.meta?.total || 0,
          pageSize
        },
        links: data.links || {}
      };
    } catch (error) {
      console.error('Failed to fetch plants:', error);
      return {
        plants: [],
        pagination: {
          currentPage: 1,
          totalPages: 0,
          totalItems: 0,
          pageSize
        },
        error: error.message
      };
    }
  }

  // Search plants by query
  async searchPlants(query, page = 1, pageSize = 9) {
    try {
      // Since search endpoint has issues, we'll filter plants by common_name or scientific_name
      const data = await this.makeRequest('/plants', {
        page,
        page_size: pageSize,
        filter: query ? `common_name=${query}` : undefined
      });
      
      let filteredPlants = data.data || [];
      
      // If we have a query, filter the results client-side as backup
      if (query) {
        filteredPlants = filteredPlants.filter(plant => 
          (plant.common_name && plant.common_name.toLowerCase().includes(query.toLowerCase())) ||
          (plant.scientific_name && plant.scientific_name.toLowerCase().includes(query.toLowerCase()))
        );
      }
      
      return {
        plants: filteredPlants.map(plant => this.formatPlantForDisplay(plant)),
        pagination: {
          currentPage: page,
          totalPages: Math.ceil((data.meta?.total || filteredPlants.length) / pageSize),
          totalItems: data.meta?.total || filteredPlants.length,
          pageSize
        },
        links: data.links || {},
        query
      };
    } catch (error) {
      console.error('Failed to search plants:', error);
      return {
        plants: [],
        pagination: {
          currentPage: 1,
          totalPages: 0,
          totalItems: 0,
          pageSize
        },
        error: error.message,
        query
      };
    }
  }

  // Get specific plant details
  async getPlantDetails(plantSlug) {
    try {
      const data = await this.makeRequest(`/plants/${plantSlug}`);
      return {
        plant: data.data || null,
        error: null
      };
    } catch (error) {
      console.error('Failed to fetch plant details:', error);
      return {
        plant: null,
        error: error.message
      };
    }
  }

  // Get species details (more comprehensive than plants)
  async getSpeciesDetails(speciesSlug) {
    try {
      const data = await this.makeRequest(`/species/${speciesSlug}`);
      return {
        species: data.data || null,
        error: null
      };
    } catch (error) {
      console.error('Failed to fetch species details:', error);
      return {
        species: null,
        error: error.message
      };
    }
  }

  // Get plant families
  async getFamilies(page = 1, pageSize = 20) {
    try {
      const data = await this.makeRequest('/families', {
        page,
        page_size: pageSize
      });
      return {
        families: data.data || [],
        pagination: {
          currentPage: page,
          totalPages: Math.ceil((data.meta?.total || 0) / pageSize),
          totalItems: data.meta?.total || 0,
          pageSize
        }
      };
    } catch (error) {
      console.error('Failed to fetch families:', error);
      return {
        families: [],
        pagination: {
          currentPage: 1,
          totalPages: 0,
          totalItems: 0,
          pageSize
        },
        error: error.message
      };
    }
  }

  // Get genus information
  async getGenus(page = 1, pageSize = 20) {
    try {
      const data = await this.makeRequest('/genus', {
        page,
        page_size: pageSize
      });
      return {
        genus: data.data || [],
        pagination: {
          currentPage: page,
          totalPages: Math.ceil((data.meta?.total || 0) / pageSize),
          totalItems: data.meta?.total || 0,
          pageSize
        }
      };
    } catch (error) {
      console.error('Failed to fetch genus:', error);
      return {
        genus: [],
        pagination: {
          currentPage: 1,
          totalPages: 0,
          totalItems: 0,
          pageSize
        },
        error: error.message
      };
    }
  }

  // Helper method to format plant data for consistent display
  formatPlantForDisplay(plant) {
    return {
      id: plant.id,
      name: plant.common_name || plant.scientific_name || 'Unknown Plant',
      scientificName: plant.scientific_name,
      commonName: plant.common_name,
      status: this.getConservationStatus(plant),
      image: plant.image_url || '/plants/default-plant.jpg',
      family: plant.family || 'Unknown Family',
      familyCommonName: plant.family_common_name,
      genus: plant.genus,
      slug: plant.slug,
      year: plant.year,
      author: plant.author,
      bibliography: plant.bibliography,
      synonyms: plant.synonyms || [],
      links: plant.links || {}
    };
  }

  // Helper method to determine conservation status
  getConservationStatus(plant) {
    // Since Trefle doesn't provide conservation status directly,
    // we'll use the plant's status or create a default
    if (plant.status === 'accepted') {
      return 'NONCONSERN';
    } else if (plant.status === 'synonym') {
      return 'NEUTRAL';
    }
    return 'NEUTRAL';
  }

  // Helper method to get a fallback image
  getPlantImage(plant) {
    if (plant.image_url) {
      return plant.image_url;
    }
    // Return a default plant image based on family or genus
    return '/plants/default-plant.jpg';
  }
}

export default new PlantService();