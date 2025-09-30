import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { LoadingService } from '../service/loading.service';

const ASSET_REGEX = /\.(png|jpg|jpeg|svg|gif|webp|css|js|ico|map|woff2?|ttf)$/i;

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const loadingService = inject(LoadingService);

  // Skip untuk assets/static & event streams
  const isAsset = req.url.includes('assets') || ASSET_REGEX.test(req.url);
  const isEventStream = req.headers.get('Accept')?.includes('text/event-stream');

  if (isAsset || isEventStream) {
    return next(req);
  }

  loadingService.show();

  return next(req).pipe(
    finalize(() => loadingService.hide())
  );
};
