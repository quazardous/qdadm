/** Registers the YAML face of StructuredField (#5333): imported by '@quazardous/qdadm/editors/yaml' */
import { defaultViewLabels } from '@quazardous/vanilla-yamleditor'
import { registerStructuredFace } from './faces'
import YamlRawFace from './YamlRawFace.vue'

// From vanilla-yamleditor 0.10, the text view hides secrets itself (#5661); 0.9 gets qdadm's masks
registerStructuredFace('yaml', YamlRawFace, { masksSecrets: 'secretText' in defaultViewLabels })
