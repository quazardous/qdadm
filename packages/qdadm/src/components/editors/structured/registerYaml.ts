/** Registers the YAML face of StructuredField (#5333): imported by '@quazardous/qdadm/editors/yaml' */
import { registerStructuredFace } from './faces'
import YamlRawFace from './YamlRawFace.vue'

// vanilla-yamleditor's text view hides the secrets its schema marks itself (#5661)
registerStructuredFace('yaml', YamlRawFace, { masksSecrets: true })
