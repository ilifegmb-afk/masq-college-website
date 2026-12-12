import type { IconType } from 'react-icons'
import {
  MdOutlineBed,
  MdOutlineDirectionsBus,
  MdOutlineLocalLibrary,
  MdOutlineRestaurant,
  MdOutlineScience,
  MdOutlineSportsVolleyball,
} from 'react-icons/md'
import type { FacilityIconName } from '@/types/admissions'

/** The icon for each facility, shared by the hero's facilities strip and the Facilities section. */
export const facilityIcons: Record<FacilityIconName, IconType> = {
  library: MdOutlineLocalLibrary,
  sports: MdOutlineSportsVolleyball,
  transport: MdOutlineDirectionsBus,
  hostel: MdOutlineBed,
  labs: MdOutlineScience,
  cafeteria: MdOutlineRestaurant,
}
