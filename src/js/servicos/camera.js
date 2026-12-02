// Serviço do recurso nativo: Câmera via Capacitor (@capacitor/camera).
// Trata explicitamente o cancelamento e a negação de permissão para que o app
// continue funcionando normalmente pelo campo de texto.
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'

async function fotografarIngrediente() {
  try {
    const foto = await Camera.getPhoto({
      quality: 75,
      allowEditing: false,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Prompt,
      promptLabelHeader: 'Fotografar ingrediente',
      promptLabelPhoto: 'Escolher da galeria',
      promptLabelPicture: 'Abrir câmera',
      promptLabelCancel: 'Cancelar',
    })

    return {
      sucesso: true,
      dataUrl: foto.dataUrl,
      negada: false,
      cancelada: false,
    }
  } catch (erro) {
    const mensagem = String(erro?.message || erro || '').toLowerCase()

    if (mensagem.includes('cancel')) {
      return {
        sucesso: false,
        negada: false,
        cancelada: true,
        mensagem: 'Captura cancelada. Você pode digitar o ingrediente normalmente.',
      }
    }

    if (
      mensagem.includes('denied') ||
      mensagem.includes('permission') ||
      mensagem.includes('notallowed')
    ) {
      return {
        sucesso: false,
        negada: true,
        cancelada: false,
        mensagem:
          'Permissão da câmera negada. Sem problema: digite o ingrediente abaixo para buscar receitas.',
      }
    }

    return {
      sucesso: false,
      negada: true,
      cancelada: false,
      mensagem:
        'Não foi possível acessar a câmera neste dispositivo. Use o campo de busca abaixo.',
    }
  }
}

export { fotografarIngrediente }
