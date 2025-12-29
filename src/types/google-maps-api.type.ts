export interface IGeocodingResponse {
  plus_code: {
    compound_code: string;
    global_code: string;
  };
  results: TGeocodingResult[];
  status: string;
}

export type TGeocodingResult = {
  address_components: {
    long_name: string;
    short_name: string;
    types: string[];
  }[];
  formatted_address: string;
  geometry: {
    location: Location;
    location_type: string;
    viewport: {
      northeast: Location;
      southwest: Location;
    };
  };
  place_id: string;
  types: string[];
};

type Location = {
  lat: number;
  lng: number;
};
