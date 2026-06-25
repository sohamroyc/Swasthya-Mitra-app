import React from 'react';
import { MaterialIcons, MaterialCommunityIcons, FontAwesome5, Ionicons } from '@expo/vector-icons';

interface IconProps {
  name: string;
  size?: number;
  color?: string;
  fill?: boolean;
}

export const MaterialSymbolsIcon: React.FC<IconProps> = ({ name, size = 24, color = '#546067', fill = false }) => {
  // Translate web Material Symbol names to native vector icon equivalents
  switch (name) {
    case 'health_and_safety':
      return <MaterialIcons name="health-and-safety" size={size} color={color} />;
    case 'bolt':
      return <MaterialCommunityIcons name="lightning-bolt" size={size} color={color} />;
    case 'cognition':
      return <MaterialCommunityIcons name="brain" size={size} color={color} />;
    case 'monitor_heart':
    case 'favorite':
      return <MaterialIcons name={fill ? "favorite" : "favorite-border"} size={size} color={color} />;
    case 'psychiatry':
      return <MaterialCommunityIcons name="head-snowflake" size={size} color={color} />;
    case 'skeleton':
      return <FontAwesome5 name="bone" size={size} color={color} />;
    case 'visibility':
      return <MaterialIcons name="visibility" size={size} color={color} />;
    case 'medical_services':
    case 'stethoscope':
      return <MaterialIcons name="medical-services" size={size} color={color} />;
    case 'dermatology':
    case 'face':
      return <MaterialCommunityIcons name="face-recognition" size={size} color={color} />;
    case 'radiology':
    case 'imagesearch_roller':
      return <MaterialIcons name="settings-brightness" size={size} color={color} />;
    case 'water_drop':
      return <Ionicons name="water" size={size} color={color} />;
    case 'local_hospital':
      return <MaterialIcons name="local-hospital" size={size} color={color} />;
    case 'help_clinic':
      return <MaterialIcons name="local-pharmacy" size={size} color={color} />;
    case 'local_pharmacy':
      return <MaterialIcons name="local-pharmacy" size={size} color={color} />;
    case 'home':
      return <MaterialIcons name="home" size={size} color={color} />;
    case 'smart_toy':
      return <MaterialIcons name="smart-toy" size={size} color={color} />;
    case 'calendar_today':
    case 'calendar_month':
      return <MaterialIcons name="calendar-today" size={size} color={color} />;
    case 'folder_shared':
      return <MaterialIcons name="folder-shared" size={size} color={color} />;
    case 'person':
      return <MaterialIcons name="person" size={size} color={color} />;
    case 'groups':
      return <MaterialIcons name="groups" size={size} color={color} />;
    case 'search':
      return <MaterialIcons name="search" size={size} color={color} />;
    case 'mic':
      return <MaterialIcons name="mic" size={size} color={color} />;
    case 'notifications':
      return <MaterialIcons name="notifications" size={size} color={color} />;
    case 'close':
      return <MaterialIcons name="close" size={size} color={color} />;
    case 'delete':
    case 'delete_forever':
      return <MaterialIcons name="delete" size={size} color={color} />;
    case 'send':
      return <MaterialIcons name="send" size={size} color={color} />;
    case 'attach_file':
      return <MaterialIcons name="attach-file" size={size} color={color} />;
    case 'info':
      return <MaterialIcons name="info" size={size} color={color} />;
    case 'add_a_photo':
      return <MaterialIcons name="add-a-photo" size={size} color={color} />;
    case 'upload_file':
    case 'upload':
      return <MaterialIcons name="file-upload" size={size} color={color} />;
    case 'verified_user':
      return <MaterialIcons name="verified-user" size={size} color={color} />;
    case 'child_care':
      return <MaterialIcons name="child-care" size={size} color={color} />;
    case 'business_center':
      return <MaterialIcons name="business-center" size={size} color={color} />;
    case 'location_on':
      return <MaterialIcons name="location-on" size={size} color={color} />;
    case 'vaccines':
      return <MaterialIcons name="local-pharmacy" size={size} color={color} />;
    case 'corporate_fare':
      return <MaterialIcons name="business" size={size} color={color} />;
    case 'verified':
      return <MaterialIcons name="verified" size={size} color={color} />;
    case 'track_changes':
      return <MaterialIcons name="track-changes" size={size} color={color} />;
    case 'shield':
      return <MaterialIcons name="shield" size={size} color={color} />;
    case 'lock':
      return <MaterialIcons name="lock" size={size} color={color} />;
    case 'assured_workload':
      return <MaterialIcons name="account-balance" size={size} color={color} />;
    case 'save':
      return <MaterialIcons name="save" size={size} color={color} />;
    case 'check_circle':
    case 'task_alt':
      return <MaterialIcons name="check-circle" size={size} color={color} />;
    case 'chevron_right':
    case 'arrow_forward':
      return <MaterialIcons name="chevron-right" size={size} color={color} />;
    case 'chevron_left':
    case 'arrow_back':
      return <MaterialIcons name="chevron-left" size={size} color={color} />;
    case 'volunteer_activism':
      return <MaterialIcons name="volunteer-activism" size={size} color={color} />;
    case 'my_location':
      return <MaterialIcons name="my-location" size={size} color={color} />;
    case 'add':
      return <MaterialIcons name="add" size={size} color={color} />;
    case 'remove':
      return <MaterialIcons name="remove" size={size} color={color} />;
    case 'filter_alt':
      return <MaterialIcons name="filter-alt" size={size} color={color} />;
    case 'schedule':
      return <MaterialIcons name="schedule" size={size} color={color} />;
    case 'emergency':
      return <MaterialIcons name="emergency" size={size} color={color} />;
    case 'recipe_long':
    case 'description':
      return <MaterialIcons name="description" size={size} color={color} />;
    case 'badge':
      return <MaterialIcons name="badge" size={size} color={color} />;
    case 'family_history':
      return <MaterialIcons name="people" size={size} color={color} />;
    case 'star':
      return <MaterialIcons name="star" size={size} color={color} />;
    default:
      return <MaterialIcons name="help" size={size} color={color} />;
  }
};

export default MaterialSymbolsIcon;
