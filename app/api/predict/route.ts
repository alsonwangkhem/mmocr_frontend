import { NextRequest, NextResponse } from 'next/server';

const FASTAPI_URL = process.env.FASTAPI_URL || 'http://localhost:9000';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    console.log(`[API] Processing file: ${file.name}, size: ${file.size} bytes, type: ${file.type}`);

    // Create a new FormData to forward to FastAPI
    // Append the file directly - don't convert to Blob as it can break the boundary
    const fastApiFormData = new FormData();
    fastApiFormData.append('file', file);

    // Forward the request to FastAPI backend
    // Remove trailing slash to avoid 307 redirect that can break multipart boundary
    const backendUrl = `${FASTAPI_URL}/efficient-predict`;
    console.log(`[API] Forwarding request to: ${backendUrl}`);

    const response = await fetch(backendUrl, {
      method: 'POST',
      body: fastApiFormData,
      // DO NOT set Content-Type header - fetch will automatically set it with the correct boundary
    });

    console.log(`[API] Backend response status: ${response.status} ${response.statusText}`);

    if (!response.ok) {
      let errorText: string;
      const contentType = response.headers.get('content-type');
      
      if (contentType && contentType.includes('application/json')) {
        try {
          const errorJson = await response.json();
          errorText = JSON.stringify(errorJson);
        } catch {
          errorText = await response.text();
        }
      } else {
        errorText = await response.text();
      }

      console.error(`[API] Backend error (${response.status}):`, errorText);
      return NextResponse.json(
        { 
          error: `Backend error: ${errorText}`,
          status: response.status,
          statusText: response.statusText
        },
        { status: response.status }
      );
    }

    // Check if response is JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      const text = await response.text();
      console.error('[API] Backend returned non-JSON response:', text.substring(0, 200));
      return NextResponse.json(
        { error: 'Backend returned invalid response format' },
        { status: 500 }
      );
    }

    let data;
    try {
      data = await response.json();
      console.log(`[API] Successfully parsed response. Has characters array: ${!!data.characters}, text length: ${data.text?.length || 0}`);
    } catch (parseError) {
      console.error('[API] Failed to parse JSON response:', parseError);
      return NextResponse.json(
        { error: 'Failed to parse backend response' },
        { status: 500 }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('[API] Error proxying to FastAPI:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    const errorStack = error instanceof Error ? error.stack : undefined;
    console.error('[API] Error stack:', errorStack);
    
    return NextResponse.json(
      { 
        error: errorMessage,
        details: process.env.NODE_ENV === 'development' ? errorStack : undefined
      },
      { status: 500 }
    );
  }
}

