import {
  useScopedHostI18n,
  vueI18nRegister,
} from '@gohighlevel/ghl-module-federation-plugin'
import da from '../locales/da.json'
import de from '../locales/de.json'
import en_US from '../locales/en_US.json'
import es from '../locales/es.json'
import fi from '../locales/fi.json'
import fr_CA from '../locales/fr_CA.json'
import fr_FR from '../locales/fr_FR.json'
import it from '../locales/it.json'
import nl from '../locales/nl.json'
import no from '../locales/no.json'
import pt_BR from '../locales/pt_BR.json'
import pt_PT from '../locales/pt_PT.json'
import sv from '../locales/sv.json'

export function setupVueI18n(store) {
  const userSpecificLanguage = store?.state?.user?.user?.platformLanguage
  const locationSpecificLanguage =
    store?.state?.locations?.currentLocation?.locale_settings?.platform
  const language = userSpecificLanguage || locationSpecificLanguage || 'en_US'
  const messages = {
    en_US,
    'en-US': en_US,
    da,
    de,
    es,
    fi,
    fr_CA,
    'fr-CA': fr_CA,
    fr_FR,
    'fr-FR': fr_FR,
    it,
    nl,
    no,
    pt_BR,
    'pt-BR': pt_BR,
    pt_PT,
    'pt-PT': pt_PT,
    sv,
  }
  vueI18nRegister(language, messages, 'funnelWebsiteDomainApp')
}

export function useVueI18n() {
  const { t } = useScopedHostI18n('funnelWebsiteDomainApp')
  return t
}
