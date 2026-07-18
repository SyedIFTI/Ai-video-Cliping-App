export interface formData{
  title:string
    url:string,
    durationStart:number,
    durationEnd:number,
    frameSize:string
}

export type FormError = {
  EmailError:string|null,
  PasswordError:string|null
}